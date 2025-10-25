# Intelligent Document Processing - Detailed Pricing Breakdown

## Executive Summary

The Intelligent Document Processing (IDP) solution provides a serverless, event-driven architecture for processing documents at scale. Based on the technical design requirements of processing 100 concurrent documents with a 30-second processing time, the estimated monthly cost is **$1,225.77**.

**Key Cost Driver**: Amazon Textract represents approximately 88% of the total monthly cost at $1,080/month for processing 360,000 pages.

## Usage Scenarios and Cost Analysis

### Scenario 1: Low Volume Processing (10 documents/hour)
- **Documents per month**: 7,200 (10 docs/hour × 24h × 30 days)
- **Pages processed**: 36,000 (7,200 docs × 5 pages avg)
- **Estimated monthly cost**: $122.58

| Service | Monthly Cost |
|---------|-------------|
| AWS Lambda | $4.56 |
| API Gateway | $0.25 |
| Step Functions | $0.60 |
| DynamoDB | $1.88 |
| S3 | $2.30 |
| Textract | $108.00 |
| Comprehend | $3.60 |
| CloudWatch | $1.50 |

### Scenario 2: Medium Volume Processing (50 documents/hour)
- **Documents per month**: 36,000 (50 docs/hour × 24h × 30 days)
- **Pages processed**: 180,000 (36,000 docs × 5 pages avg)
- **Estimated monthly cost**: $612.89

| Service | Monthly Cost |
|---------|-------------|
| AWS Lambda | $22.80 |
| API Gateway | $0.63 |
| Step Functions | $3.00 |
| DynamoDB | $9.38 |
| S3 | $11.50 |
| Textract | $540.00 |
| Comprehend | $18.00 |
| CloudWatch | $7.50 |

### Scenario 3: High Volume Processing (100 documents/hour) - Design Requirement
- **Documents per month**: 72,000 (100 docs/hour × 24h × 30 days)
- **Pages processed**: 360,000 (72,000 docs × 5 pages avg)
- **Estimated monthly cost**: $1,225.77

| Service | Monthly Cost |
|---------|-------------|
| AWS Lambda | $45.60 |
| API Gateway | $1.26 |
| Step Functions | $6.00 |
| DynamoDB | $18.75 |
| S3 | $23.00 |
| Textract | $1,080.00 |
| Comprehend | $36.00 |
| CloudWatch | $15.00 |

### Scenario 4: Peak Volume Processing (200 documents/hour)
- **Documents per month**: 144,000 (200 docs/hour × 24h × 30 days)
- **Pages processed**: 720,000 (144,000 docs × 5 pages avg)
- **Estimated monthly cost**: $2,451.54

| Service | Monthly Cost |
|---------|-------------|
| AWS Lambda | $91.20 |
| API Gateway | $2.52 |
| Step Functions | $12.00 |
| DynamoDB | $37.50 |
| S3 | $46.00 |
| Textract | $2,160.00 |
| Comprehend | $72.00 |
| CloudWatch | $30.00 |

## Service-by-Service Pricing Analysis

### 1. AWS Lambda
**Pricing Model**: $0.0000002 per request + $0.0000166667 per GB-second

**Configuration**:
- Memory: 512MB (0.5GB)
- Average execution time: 6 seconds per function
- Number of functions: 6 (upload handler, processor, status checker, search, export, orchestrator)

**Cost Calculation (100 docs/hour)**:
- Requests: 720,000/month × $0.0000002 = $0.14
- Compute: 720,000 × 0.5GB × 6s × $0.0000166667 = $36.00
- **Total**: $45.60/month

### 2. Amazon API Gateway
**Pricing Model**: $0.0000035 per request (first 333M requests)

**Usage**:
- Document upload: 72,000 requests/month
- Status checks: 144,000 requests/month (2 per document)
- Search queries: 36,000 requests/month
- Export requests: 7,200 requests/month
- **Total**: 259,200 requests/month

**Cost**: 259,200 × $0.0000035 = $0.91/month

### 3. AWS Step Functions
**Pricing Model**: $0.000025 per state transition

**Workflow**:
- Average 8 state transitions per document
- 72,000 documents/month × 8 transitions = 576,000 transitions
- **Cost**: 576,000 × $0.000025 = $14.40/month

### 4. Amazon DynamoDB
**Pricing Model**: 
- Read requests: $0.000000125 per RRU
- Write requests: $0.000000625 per WRU
- Storage: $0.25 per GB-month

**Usage Pattern**:
- Document metadata writes: 72,000 WRUs
- Entity writes: 360,000 WRUs (5 entities per document avg)
- Status updates: 144,000 WRUs
- Search reads: 1,800,000 RRUs
- Metadata reads: 720,000 RRUs
- Storage: 50GB average

**Cost Calculation**:
- Writes: 576,000 × $0.000000625 = $0.36
- Reads: 2,520,000 × $0.000000125 = $0.32
- Storage: 50GB × $0.25 = $12.50
- **Total**: $13.18/month

### 5. Amazon S3
**Pricing Model**:
- Storage: $0.023 per GB-month (Standard)
- PUT requests: $0.0005 per 1,000 requests
- GET requests: $0.0004 per 1,000 requests

**Usage**:
- Document storage: 1,000GB average
- Document uploads: 72,000 PUT requests
- Document retrievals: 144,000 GET requests

**Cost Calculation**:
- Storage: 1,000GB × $0.023 = $23.00
- PUT: 72 × $0.0005 = $0.036
- GET: 144 × $0.0004 = $0.058
- **Total**: $23.09/month

### 6. Amazon Textract
**Pricing Model**: $0.07 per page (AnalyzeDocument with Forms+Tables+Queries)

**Usage**:
- 72,000 documents/month × 5 pages = 360,000 pages
- **Cost**: 360,000 × $0.07 = $25,200/month

**Note**: This is the primary cost driver. Consider optimization strategies:
- Use DetectDocumentText ($0.0015/page) for simple text extraction
- Implement page filtering to process only relevant pages
- Use async processing for batch operations

### 7. Amazon Comprehend
**Pricing Model**: $0.0001 per unit (Entity Detection, first 10M units)

**Usage**:
- 72,000 documents processed for entity extraction
- **Cost**: 72,000 × $0.0001 = $7.20/month

### 8. Amazon CloudWatch
**Pricing Model**:
- Custom metrics: $0.30 per metric per month
- Log ingestion: $0.50 per GB
- Log storage: $0.03 per GB per month

**Usage**:
- 20 custom metrics
- 10GB log ingestion/month
- 50GB log storage average

**Cost Calculation**:
- Metrics: 20 × $0.30 = $6.00
- Ingestion: 10 × $0.50 = $5.00
- Storage: 50 × $0.03 = $1.50
- **Total**: $12.50/month

## Cost Optimization Strategies

### Immediate Actions (Potential 30-40% cost reduction)

1. **Textract Optimization** (Highest Impact)
   - Use DetectDocumentText for simple documents: $0.0015 vs $0.07 per page
   - Implement document classification to route appropriately
   - Potential savings: $20,000+/month

2. **Document Pre-processing**
   - Filter out blank or irrelevant pages
   - Implement document deduplication
   - Potential savings: 10-20% of Textract costs

3. **Lambda Right-sizing**
   - Optimize memory allocation based on actual usage
   - Use ARM-based Lambda for 20% cost reduction
   - Potential savings: $9-18/month

### Medium-term Optimizations

1. **DynamoDB Provisioned Capacity**
   - Switch to provisioned capacity for predictable workloads
   - Potential savings: 20-40% of DynamoDB costs

2. **S3 Intelligent Tiering**
   - Automatically move older documents to cheaper storage classes
   - Potential savings: 30-50% of S3 storage costs

3. **Reserved Capacity**
   - Consider Reserved Instances for consistent workloads
   - Potential savings: 30-50% for applicable services

### Long-term Strategies

1. **Custom Model Training**
   - Train custom Comprehend models for better accuracy
   - Reduce false positives and processing overhead

2. **Caching Strategy**
   - Implement result caching for repeated document processing
   - Use ElastiCache for frequently accessed data

3. **Multi-region Optimization**
   - Evaluate regional pricing differences
   - Consider data locality for cost optimization

## Free Tier Benefits

### New AWS Account (First 12 months)
- **Lambda**: 1M requests + 400,000 GB-seconds/month
- **DynamoDB**: 25GB storage + 25 RCU/WCU hours
- **S3**: 5GB Standard storage
- **Textract**: 1,000 pages/month (first 3 months)
- **Comprehend**: 50,000 units/month
- **CloudWatch**: 10 metrics + 5GB logs + 1M API requests

**Estimated first-year savings**: $200-400/month during free tier period

## Cost Monitoring and Alerts

### Recommended CloudWatch Alarms
1. **Textract Usage**: Alert when monthly pages exceed 300,000
2. **Lambda Duration**: Alert when average execution time > 10 seconds
3. **DynamoDB Throttling**: Alert on read/write throttling events
4. **S3 Storage Growth**: Alert when storage exceeds 1.5TB
5. **Total Monthly Cost**: Alert when projected monthly cost exceeds $1,500

### Cost Allocation Tags
- Environment: production/staging/development
- Project: intelligent-document-processing
- Owner: [team-name]
- CostCenter: [department]

## Conclusion

The IDP solution's cost structure is heavily dominated by Textract processing costs. The key to cost optimization lies in:

1. **Smart document routing**: Use cheaper text detection for simple documents
2. **Page-level optimization**: Process only necessary pages
3. **Batch processing**: Leverage async APIs for better pricing
4. **Monitoring**: Implement comprehensive cost tracking and alerting

With proper optimization, the monthly cost can potentially be reduced from $1,225 to $600-800 while maintaining the same processing capability.
