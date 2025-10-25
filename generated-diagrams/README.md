# AWS Architecture Diagrams - Intelligent Document Processing

## Overview
This directory contains AWS architecture diagrams for the Intelligent Document Processing (IDP) application, generated based on the technical design specification.

## Generated Diagrams

### 1. IDP Architecture (`idp_architecture.png`)
**Purpose**: High-level system architecture overview
**Components**:
- Frontend layer with user interface
- API Gateway with Lambda functions for different operations
- Processing pipeline with Step Functions, Textract, and Comprehend
- Storage layer with S3 and DynamoDB
- Monitoring with CloudWatch and X-Ray

### 2. IDP Detailed Flow (`idp_detailed_flow.png`)
**Purpose**: Comprehensive view of all system components and data flows
**Components**:
- React web application frontend
- Complete API layer with all Lambda functions
- Detailed processing pipeline with SQS queuing
- All DynamoDB tables (Documents, Entities, Search Index)
- Security components (IAM, KMS)
- Complete monitoring stack

### 3. Document Processing Workflow (`idp_processing_workflow.png`)
**Purpose**: Step-by-step document processing flow
**Workflow Steps**:
1. User uploads document via API Gateway
2. Lambda stores document in S3 and metadata in DynamoDB
3. Step Functions orchestrates processing pipeline
4. Textract extracts text and document structure
5. Comprehend performs entity recognition and NLP
6. Results stored in DynamoDB with updated status
7. User can search and export processed data

## Key AWS Services Used

### Compute
- **AWS Lambda**: Serverless functions for API operations and processing
- **AWS Step Functions**: Workflow orchestration for document processing

### Storage
- **Amazon S3**: Document storage with lifecycle policies
- **Amazon DynamoDB**: Metadata, entities, and search index storage

### AI/ML Services
- **Amazon Textract**: OCR and document analysis
- **Amazon Comprehend**: Natural language processing and entity extraction

### Integration
- **Amazon API Gateway**: RESTful API endpoints
- **Amazon SQS**: Asynchronous message queuing

### Security & Monitoring
- **AWS IAM**: Identity and access management
- **AWS KMS**: Encryption key management
- **Amazon CloudWatch**: Logging and monitoring
- **AWS X-Ray**: Distributed tracing

## Architecture Benefits

1. **Serverless**: Auto-scaling, pay-per-use compute model
2. **Event-driven**: Asynchronous processing with SQS queuing
3. **Resilient**: Built-in retry logic and error handling
4. **Secure**: Encryption at rest and in transit, IAM-based access control
5. **Observable**: Comprehensive logging, monitoring, and tracing
6. **Cost-effective**: On-demand pricing for variable workloads

## Data Flow Summary

```
User → API Gateway → Lambda → S3 (Document Storage)
                           ↓
Step Functions → SQS → Textract → Comprehend → DynamoDB
                                              ↓
User ← API Gateway ← Lambda ← DynamoDB (Search/Export)
```

## File Locations
- `/generated-diagrams/idp_architecture.png` - High-level architecture
- `/generated-diagrams/idp_detailed_flow.png` - Detailed component view
- `/generated-diagrams/idp_processing_workflow.png` - Processing workflow
