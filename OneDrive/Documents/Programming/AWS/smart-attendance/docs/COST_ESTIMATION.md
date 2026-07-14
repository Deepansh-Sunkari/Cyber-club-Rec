# Cost Estimation

This architecture is designed to run well under the $50/month AWS Academy budget limit.

## Assumptions
- College with 2,000 students, 100 faculty
- ~5 attendance sessions per student per day
- Total attendance marks: 10,000 per day = ~220,000 per month (assuming 22 working days)
- Face registration: one-time event (negligible monthly cost)

## Estimated Monthly Costs

| Service | Metric | Estimated Usage | Cost |
|---------|--------|-----------------|------|
| **Amazon Cognito** | MAU (Monthly Active Users) | 2,100 MAUs | $0.00 (Free Tier covers 50k MAUs) |
| **AWS Lambda** | Requests & Compute | ~300,000 requests, 200ms avg duration, 256MB memory | $0.00 (Free Tier covers 1M reqs, 400k GB-sec) |
| **Amazon API Gateway** | API Calls | ~300,000 requests | $0.00 (Free Tier covers 1M REST API calls) |
| **Amazon DynamoDB** | Write/Read Request Units | ~500k WRUs, ~1M RRUs | $0.00 (Free Tier covers 25GB storage, 200M requests) |
| **Amazon S3** | Storage & Transfer | <1 GB storage, <5 GB Out | $0.00 (Free Tier covers 5GB storage, 100GB Out) |
| **Amazon CloudFront** | Data Transfer Out | ~20 GB | $0.00 (Free Tier covers 1TB Out) |
| **AWS Rekognition** | Image processing | 0 images (Processed Client-side) | $0.00 |

### Total Estimated Monthly Cost: **$0.00**

Even if usage exceeds the generous AWS Free Tier (which applies to AWS Academy accounts), the serverless pay-per-request model ensures costs remain incredibly low. For example, 1 million Lambda requests cost ~$0.20, and 1 million API Gateway requests cost $1.00.

You will easily stay under the $50 limit.
