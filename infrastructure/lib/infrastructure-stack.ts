import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as s3n from 'aws-cdk-lib/aws-s3-notifications';
import * as stepfunctions from 'aws-cdk-lib/aws-stepfunctions';
import * as sfnTasks from 'aws-cdk-lib/aws-stepfunctions-tasks';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Construct } from 'constructs';

export class IntelligentDocumentProcessingStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const suffix = '102520251658';

    // S3 Bucket for document storage
    const documentBucket = new s3.Bucket(this, `DocumentBucket-${suffix}`, {
      bucketName: `idp-documents-${suffix}`,
      encryption: s3.BucketEncryption.S3_MANAGED,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
      cors: [{
        allowedMethods: [s3.HttpMethods.GET, s3.HttpMethods.PUT, s3.HttpMethods.POST],
        allowedOrigins: ['*'],
        allowedHeaders: ['*'],
        maxAge: 3000
      }]
    });

    // DynamoDB Tables
    const documentsTable = new dynamodb.Table(this, `DocumentsTable-${suffix}`, {
      tableName: `idp-documents-${suffix}`,
      partitionKey: { name: 'documentId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PROVISIONED,
      readCapacity: 5,
      writeCapacity: 5,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      encryption: dynamodb.TableEncryption.AWS_MANAGED
    });

    documentsTable.addGlobalSecondaryIndex({
      indexName: 'status-index',
      partitionKey: { name: 'status', type: dynamodb.AttributeType.STRING },
      readCapacity: 5,
      writeCapacity: 5
    });

    const entitiesTable = new dynamodb.Table(this, `EntitiesTable-${suffix}`, {
      tableName: `idp-entities-${suffix}`,
      partitionKey: { name: 'entityId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PROVISIONED,
      readCapacity: 5,
      writeCapacity: 5,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      encryption: dynamodb.TableEncryption.AWS_MANAGED
    });

    entitiesTable.addGlobalSecondaryIndex({
      indexName: 'document-index',
      partitionKey: { name: 'documentId', type: dynamodb.AttributeType.STRING },
      readCapacity: 5,
      writeCapacity: 5
    });

    // SQS Queue for processing
    const processingQueue = new sqs.Queue(this, `ProcessingQueue-${suffix}`, {
      queueName: `idp-processing-${suffix}`,
      visibilityTimeout: cdk.Duration.minutes(15),
      deadLetterQueue: {
        queue: new sqs.Queue(this, `ProcessingDLQ-${suffix}`, {
          queueName: `idp-processing-dlq-${suffix}`
        }),
        maxReceiveCount: 3
      }
    });

    // IAM Role for Lambda functions
    const lambdaRole = new iam.Role(this, `LambdaRole-${suffix}`, {
      roleName: `idp-lambda-role-${suffix}`,
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaBasicExecutionRole')
      ],
      inlinePolicies: {
        'TextractComprehendPolicy': new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              effect: iam.Effect.ALLOW,
              actions: [
                'textract:*',
                'comprehend:*',
                'bedrock:InvokeModel'
              ],
              resources: ['*']
            })
          ]
        })
      }
    });

    // IAM Role for Step Functions trigger
    const triggerRole = new iam.Role(this, `TriggerRole-${suffix}`, {
      roleName: `idp-trigger-role-${suffix}`,
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaBasicExecutionRole')
      ]
    });

    // Grant permissions
    documentBucket.grantReadWrite(lambdaRole);
    documentsTable.grantReadWriteData(lambdaRole);
    entitiesTable.grantReadWriteData(lambdaRole);
    processingQueue.grantSendMessages(lambdaRole);
    processingQueue.grantConsumeMessages(lambdaRole);

    // Lambda Functions
    const uploadFunction = new lambda.Function(this, `UploadFunction-${suffix}`, {
      functionName: `idp-upload-${suffix}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      role: lambdaRole,
      code: lambda.Code.fromInline(`
        const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
        const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
        const { DynamoDBClient, PutItemCommand } = require('@aws-sdk/client-dynamodb');
        const crypto = require('crypto');

        const s3 = new S3Client();
        const dynamodb = new DynamoDBClient();

        exports.handler = async (event) => {
          try {
            const { fileName, fileSize, contentType } = JSON.parse(event.body);
            
            if (fileSize > 10 * 1024 * 1024) {
              return {
                statusCode: 400,
                headers: { 'Access-Control-Allow-Origin': '*' },
                body: JSON.stringify({ error: 'File size exceeds 10MB limit' })
              };
            }

            const documentId = crypto.randomUUID();
            const s3Key = \`documents/\${documentId}/\${fileName}\`;

            const command = new PutObjectCommand({
              Bucket: '${documentBucket.bucketName}',
              Key: s3Key,
              ContentType: contentType
            });

            const presignedUrl = await getSignedUrl(s3, command, { expiresIn: 3600 });

            await dynamodb.send(new PutItemCommand({
              TableName: '${documentsTable.tableName}',
              Item: {
                documentId: { S: documentId },
                fileName: { S: fileName },
                fileSize: { N: fileSize.toString() },
                uploadDate: { S: new Date().toISOString() },
                status: { S: 'queued' },
                s3Key: { S: s3Key }
              }
            }));

            return {
              statusCode: 200,
              headers: { 'Access-Control-Allow-Origin': '*' },
              body: JSON.stringify({ documentId, presignedUrl })
            };
          } catch (error) {
            console.error('Upload error:', error);
            return {
              statusCode: 500,
              headers: { 'Access-Control-Allow-Origin': '*' },
              body: JSON.stringify({ error: error.message })
            };
          }
        };
      `),
      environment: {
        BUCKET_NAME: documentBucket.bucketName,
        DOCUMENTS_TABLE: documentsTable.tableName
      },
      timeout: cdk.Duration.seconds(30)
    });

    const processFunction = new lambda.Function(this, `ProcessFunction-${suffix}`, {
      functionName: `idp-process-${suffix}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      role: lambdaRole,
      code: lambda.Code.fromInline(`
        const { TextractClient, StartDocumentTextDetectionCommand, GetDocumentTextDetectionCommand } = require('@aws-sdk/client-textract');
        const { ComprehendClient, DetectEntitiesCommand } = require('@aws-sdk/client-comprehend');
        const { DynamoDBClient, UpdateItemCommand, PutItemCommand } = require('@aws-sdk/client-dynamodb');
        const crypto = require('crypto');

        const textract = new TextractClient();
        const comprehend = new ComprehendClient();
        const dynamodb = new DynamoDBClient();

        exports.handler = async (event) => {
          try {
            const { documentId, s3Key } = event;

            await dynamodb.send(new UpdateItemCommand({
              TableName: '${documentsTable.tableName}',
              Key: { documentId: { S: documentId } },
              UpdateExpression: 'SET #status = :status',
              ExpressionAttributeNames: { '#status': 'status' },
              ExpressionAttributeValues: { ':status': { S: 'processing' } }
            }));

            const textractCommand = new StartDocumentTextDetectionCommand({
              DocumentLocation: {
                S3Object: {
                  Bucket: '${documentBucket.bucketName}',
                  Name: s3Key
                }
              }
            });

            const textractResponse = await textract.send(textractCommand);
            const jobId = textractResponse.JobId;

            let jobStatus = 'IN_PROGRESS';
            let extractedText = '';

            while (jobStatus === 'IN_PROGRESS') {
              await new Promise(resolve => setTimeout(resolve, 5000));
              
              const getCommand = new GetDocumentTextDetectionCommand({ JobId: jobId });
              const result = await textract.send(getCommand);
              jobStatus = result.JobStatus;

              if (jobStatus === 'SUCCEEDED') {
                extractedText = result.Blocks
                  .filter(block => block.BlockType === 'LINE')
                  .map(block => block.Text)
                  .join(' ');
              }
            }

            if (extractedText) {
              const comprehendCommand = new DetectEntitiesCommand({
                Text: extractedText,
                LanguageCode: 'en'
              });

              const entities = await comprehend.send(comprehendCommand);

              for (const entity of entities.Entities) {
                await dynamodb.send(new PutItemCommand({
                  TableName: '${entitiesTable.tableName}',
                  Item: {
                    entityId: { S: crypto.randomUUID() },
                    documentId: { S: documentId },
                    entityType: { S: entity.Type },
                    entityValue: { S: entity.Text },
                    confidence: { N: entity.Score.toString() },
                    extractedAt: { S: new Date().toISOString() }
                  }
                }));
              }
            }

            await dynamodb.send(new UpdateItemCommand({
              TableName: '${documentsTable.tableName}',
              Key: { documentId: { S: documentId } },
              UpdateExpression: 'SET #status = :status, processingTime = :time',
              ExpressionAttributeNames: { '#status': 'status' },
              ExpressionAttributeValues: { 
                ':status': { S: 'completed' },
                ':time': { N: Date.now().toString() }
              }
            }));

            return { statusCode: 200, body: 'Processing completed' };
          } catch (error) {
            console.error('Processing error:', error);
            await dynamodb.send(new UpdateItemCommand({
              TableName: '${documentsTable.tableName}',
              Key: { documentId: { S: event.documentId } },
              UpdateExpression: 'SET #status = :status, errorMessage = :error',
              ExpressionAttributeNames: { '#status': 'status' },
              ExpressionAttributeValues: { 
                ':status': { S: 'failed' },
                ':error': { S: error.message }
              }
            }));
            throw error;
          }
        };
      `),
      environment: {
        BUCKET_NAME: documentBucket.bucketName,
        DOCUMENTS_TABLE: documentsTable.tableName,
        ENTITIES_TABLE: entitiesTable.tableName
      },
      timeout: cdk.Duration.minutes(15)
    });

    const searchFunction = new lambda.Function(this, `SearchFunction-${suffix}`, {
      functionName: `idp-search-${suffix}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      role: lambdaRole,
      code: lambda.Code.fromInline(`
        const { DynamoDBClient, ScanCommand, QueryCommand } = require('@aws-sdk/client-dynamodb');
        const dynamodb = new DynamoDBClient();

        exports.handler = async (event) => {
          try {
            const { queryStringParameters } = event;
            const query = queryStringParameters?.q;
            const type = queryStringParameters?.type;
            const status = queryStringParameters?.status;

            let command;
            if (status) {
              command = new QueryCommand({
                TableName: '${documentsTable.tableName}',
                IndexName: 'status-index',
                KeyConditionExpression: '#status = :status',
                ExpressionAttributeNames: { '#status': 'status' },
                ExpressionAttributeValues: { ':status': { S: status } }
              });
            } else {
              command = new ScanCommand({
                TableName: '${documentsTable.tableName}'
              });
            }

            const result = await dynamodb.send(command);
            const documents = result.Items.map(item => ({
              documentId: item.documentId.S,
              fileName: item.fileName.S,
              fileSize: parseInt(item.fileSize.N),
              uploadDate: item.uploadDate.S,
              status: item.status.S,
              processingTime: item.processingTime?.N ? parseInt(item.processingTime.N) : null
            }));

            return {
              statusCode: 200,
              headers: { 'Access-Control-Allow-Origin': '*' },
              body: JSON.stringify({ documents })
            };
          } catch (error) {
            return {
              statusCode: 500,
              headers: { 'Access-Control-Allow-Origin': '*' },
              body: JSON.stringify({ error: error.message })
            };
          }
        };
      `),
      environment: {
        DOCUMENTS_TABLE: documentsTable.tableName
      },
      timeout: cdk.Duration.seconds(30)
    });

    // Step Functions State Machine (define first)
    const processTask = new sfnTasks.LambdaInvoke(this, `ProcessTask-${suffix}`, {
      lambdaFunction: processFunction,
      outputPath: '$.Payload'
    });

    const stateMachine = new stepfunctions.StateMachine(this, `ProcessingStateMachine-${suffix}`, {
      stateMachineName: `idp-processing-${suffix}`,
      definition: processTask,
      timeout: cdk.Duration.minutes(30)
    });

    // S3 Trigger Lambda Function
    const triggerFunction = new lambda.Function(this, `TriggerFunction-${suffix}`, {
      functionName: `idp-trigger-${suffix}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      role: triggerRole,
      code: lambda.Code.fromInline(`
        const { SFNClient, StartExecutionCommand } = require('@aws-sdk/client-sfn');
        const stepfunctions = new SFNClient();

        exports.handler = async (event) => {
          try {
            console.log('S3 event received:', JSON.stringify(event, null, 2));
            
            for (const record of event.Records) {
              if (record.eventName.startsWith('ObjectCreated')) {
                const bucket = record.s3.bucket.name;
                const key = decodeURIComponent(record.s3.object.key.replace(/\\+/g, ' '));
                
                console.log(\`Processing S3 object: \${key}\`);
                
                // Extract document ID from S3 key (documents/{documentId}/{fileName})
                const pathParts = key.split('/');
                if (pathParts.length >= 3 && pathParts[0] === 'documents') {
                  const documentId = pathParts[1];
                  
                  const input = {
                    documentId: documentId,
                    s3Key: key,
                    bucket: bucket
                  };

                  console.log(\`Starting Step Functions execution for document: \${documentId}\`);

                  await stepfunctions.send(new StartExecutionCommand({
                    stateMachineArn: '${stateMachine.stateMachineArn}',
                    input: JSON.stringify(input),
                    name: \`processing-\${documentId}-\${Date.now()}\`
                  }));
                  
                  console.log(\`Started processing for document: \${documentId}\`);
                }
              }
            }
            return { statusCode: 200, body: 'Processing triggered' };
          } catch (error) {
            console.error('Error triggering processing:', error);
            throw error;
          }
        };
      `),
      environment: {
        STATE_MACHINE_ARN: stateMachine.stateMachineArn
      },
      timeout: cdk.Duration.seconds(30)
    });

    // Grant Step Functions permissions to trigger role
    stateMachine.grantStartExecution(triggerRole);

    // Add S3 event notification
    documentBucket.addEventNotification(
      s3.EventType.OBJECT_CREATED,
      new s3n.LambdaDestination(triggerFunction),
      { prefix: 'documents/' }
    );

    // API Gateway
    const api = new apigateway.RestApi(this, `DocumentProcessingApi-${suffix}`, {
      restApiName: `idp-api-${suffix}`,
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: ['Content-Type', 'Authorization']
      }
    });

    const documentsResource = api.root.addResource('documents');
    documentsResource.addMethod('POST', new apigateway.LambdaIntegration(uploadFunction));
    documentsResource.addMethod('GET', new apigateway.LambdaIntegration(searchFunction));

    // Output API endpoint
    new cdk.CfnOutput(this, 'ApiEndpoint', {
      value: api.url,
      description: 'API Gateway endpoint URL'
    });

    new cdk.CfnOutput(this, 'DocumentsBucket', {
      value: documentBucket.bucketName,
      description: 'S3 bucket for document storage'
    });
  }
}
