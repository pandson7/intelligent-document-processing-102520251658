# Intelligent Document Processing System

A comprehensive AWS-based solution for intelligent document processing using AI/ML services for document analysis, text extraction, and data processing workflows.

## 🏗️ Architecture Overview

This system leverages AWS services to create a scalable, serverless document processing pipeline:

- **Amazon S3**: Document storage and static website hosting
- **AWS Lambda**: Serverless compute for document processing
- **Amazon Textract**: AI-powered text and data extraction
- **Amazon Comprehend**: Natural language processing and sentiment analysis
- **Amazon API Gateway**: RESTful API endpoints
- **AWS Step Functions**: Workflow orchestration
- **Amazon DynamoDB**: Metadata and results storage
- **Amazon CloudWatch**: Monitoring and logging

## 📁 Project Structure

```
intelligent-document-processing-102520251658/
├── README.md                           # This file
├── DEPLOYMENT_SUMMARY.md              # Deployment guide and results
├── jira_stories_summary.md            # Project management stories
├── package.json                       # Root project dependencies
├── specs/                             # Project specifications
│   ├── requirements.md                # Functional requirements
│   ├── design.md                     # System design document
│   └── tasks.md                      # Implementation tasks
├── infrastructure/                    # AWS CDK Infrastructure as Code
│   ├── bin/infrastructure.ts         # CDK app entry point
│   ├── lib/infrastructure-stack.ts   # Main infrastructure stack
│   ├── cdk.json                      # CDK configuration
│   ├── package.json                  # CDK dependencies
│   └── test/                         # Infrastructure tests
├── frontend/                          # React TypeScript web application
│   ├── src/                          # Source code
│   ├── public/                       # Static assets
│   ├── package.json                  # Frontend dependencies
│   └── README.md                     # Frontend documentation
├── generated-diagrams/               # Architecture diagrams
│   ├── idp_architecture.png         # High-level architecture
│   ├── idp_detailed_flow.png        # Detailed process flow
│   ├── idp_processing_workflow.png  # Processing workflow
│   └── README.md                     # Diagram descriptions
├── pricing/                          # Cost analysis
│   ├── cost_analysis_report.md      # Comprehensive cost analysis
│   ├── detailed_pricing_breakdown.md # Service-by-service pricing
│   └── pricing_summary.md           # Executive pricing summary
└── tasks/                            # Task definitions
    ├── specification_task.md         # Requirements gathering
    ├── diagram_task.md              # Architecture design
    ├── development_task.md          # Implementation tasks
    ├── pricing_task.md              # Cost analysis
    ├── jira_story_task.md           # Project management
    └── github_artifact_task.md      # Repository management
```

## 🚀 Quick Start

### Prerequisites

- AWS CLI configured with appropriate permissions
- Node.js 18+ and npm
- AWS CDK CLI (`npm install -g aws-cdk`)
- TypeScript (`npm install -g typescript`)

### 1. Clone and Setup

```bash
git clone <repository-url>
cd intelligent-document-processing-102520251658
npm install
```

### 2. Deploy Infrastructure

```bash
cd infrastructure
npm install
npm run build
cdk bootstrap  # First time only
cdk deploy
```

### 3. Deploy Frontend

```bash
cd frontend
npm install
npm run build
# Upload build/ contents to S3 bucket created by CDK
```

### 4. Test the System

```bash
# Run validation script
node validate-system.js

# Test document upload
node test-upload.js
```

## 🔧 Configuration

### Environment Variables

The system uses the following environment variables:

- `AWS_REGION`: AWS region for deployment (default: us-east-1)
- `STACK_NAME`: CloudFormation stack name
- `S3_BUCKET_NAME`: Document storage bucket name
- `API_GATEWAY_URL`: API endpoint URL

### CDK Configuration

Key configuration options in `infrastructure/cdk.json`:

```json
{
  "app": "npx ts-node --prefer-ts-exts bin/infrastructure.ts",
  "context": {
    "@aws-cdk/core:enableStackNameDuplicates": true,
    "@aws-cdk/core:stackRelativeExports": true
  }
}
```

## 📊 Features

### Document Processing Pipeline

1. **Document Upload**: Secure upload to S3 with pre-signed URLs
2. **Text Extraction**: Amazon Textract for OCR and form data extraction
3. **Content Analysis**: Amazon Comprehend for entity recognition and sentiment
4. **Workflow Orchestration**: Step Functions for complex processing workflows
5. **Results Storage**: DynamoDB for metadata and processing results
6. **Real-time Updates**: WebSocket API for progress notifications

### Web Interface

- **Drag & Drop Upload**: Intuitive document upload interface
- **Processing Status**: Real-time progress tracking
- **Results Viewer**: Formatted display of extracted data
- **Download Options**: Export results in multiple formats
- **Responsive Design**: Mobile-friendly interface

### API Endpoints

- `POST /upload`: Upload documents
- `GET /status/{id}`: Check processing status
- `GET /results/{id}`: Retrieve processing results
- `DELETE /documents/{id}`: Delete documents
- `GET /health`: System health check

## 🔍 Monitoring and Logging

### CloudWatch Integration

- **Metrics**: Custom metrics for processing times and success rates
- **Logs**: Centralized logging for all Lambda functions
- **Alarms**: Automated alerts for system issues
- **Dashboards**: Visual monitoring of system performance

### Key Metrics

- Document processing latency
- Error rates by service
- API Gateway request counts
- Lambda function durations
- DynamoDB read/write capacity

## 💰 Cost Optimization

### Estimated Monthly Costs

Based on 1,000 documents/month processing:

- **S3 Storage**: $2-5
- **Lambda Compute**: $10-20
- **Textract**: $15-30
- **Comprehend**: $5-15
- **API Gateway**: $3-7
- **DynamoDB**: $5-10
- **Total**: $40-87/month

See `pricing/` directory for detailed cost analysis.

## 🧪 Testing

### Unit Tests

```bash
cd infrastructure
npm test
```

### Integration Tests

```bash
# Test API endpoints
npm run test:integration

# Test document processing
npm run test:e2e
```

### Load Testing

```bash
# Simulate high document volume
npm run test:load
```

## 🔒 Security

### IAM Roles and Policies

- **Least Privilege**: Minimal required permissions
- **Service-Specific Roles**: Separate roles for each service
- **Cross-Service Access**: Secure service-to-service communication

### Data Protection

- **Encryption at Rest**: S3 and DynamoDB encryption
- **Encryption in Transit**: HTTPS/TLS for all communications
- **Access Logging**: Comprehensive audit trails
- **Data Retention**: Configurable document retention policies

## 📈 Scaling

### Auto Scaling Configuration

- **Lambda Concurrency**: Automatic scaling based on demand
- **DynamoDB**: On-demand billing with auto-scaling
- **API Gateway**: Built-in scaling capabilities
- **S3**: Unlimited storage capacity

### Performance Optimization

- **Parallel Processing**: Concurrent document processing
- **Caching**: CloudFront for static content
- **Connection Pooling**: Optimized database connections
- **Batch Processing**: Efficient bulk operations

## 🛠️ Development

### Local Development

```bash
# Start local development server
cd frontend
npm start

# Run CDK in watch mode
cd infrastructure
cdk watch
```

### Code Quality

- **ESLint**: JavaScript/TypeScript linting
- **Prettier**: Code formatting
- **Husky**: Git hooks for quality checks
- **Jest**: Unit testing framework

## 📚 Documentation

- [Requirements](specs/requirements.md) - Functional and non-functional requirements
- [System Design](specs/design.md) - Detailed architecture and design decisions
- [Deployment Guide](DEPLOYMENT_SUMMARY.md) - Step-by-step deployment instructions
- [API Documentation](frontend/README.md) - API endpoints and usage
- [Cost Analysis](pricing/cost_analysis_report.md) - Comprehensive cost breakdown

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:

- Create an issue in this repository
- Check the [troubleshooting guide](DEPLOYMENT_SUMMARY.md#troubleshooting)
- Review the [FAQ section](specs/requirements.md#faq)

## 🏷️ Version History

- **v1.0.0** - Initial release with core document processing features
- **v1.1.0** - Added real-time processing status updates
- **v1.2.0** - Enhanced security and monitoring capabilities

---

**Built with ❤️ using AWS CDK, React, and TypeScript**
