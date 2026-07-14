# AWS Architecture

The Smart Attendance system uses a serverless architecture designed to minimize costs while providing high availability. All heavy processing (face recognition) is offloaded to the client browser.

```mermaid
graph TD
    Client[Browser App\nReact + face-api.js] -->|Hosts static files| CloudFront
    CloudFront -->|Origin| S3Frontend[(S3 Bucket\nFrontend Assets)]
    
    Client -->|Authenticates| Cognito[Amazon Cognito\nUser Pool]
    
    Client -->|REST API Calls\n+ JWT Token| APIGateway[API Gateway]
    
    APIGateway -->|Proxies to| Lambda
    
    subgraph "Serverless Backend"
        Lambda[AWS Lambda Functions]
        Lambda -->|Read/Write| DynamoDB[(DynamoDB\nSingle Table)]
        Lambda -->|Store Temp Images| S3Temp[(S3 Bucket\nFaces)]
    end
    
    classDef aws fill:#FF9900,stroke:#232F3E,stroke-width:2px,color:white;
    class Cognito,APIGateway,Lambda,DynamoDB,S3Frontend,S3Temp,CloudFront aws;
```

## Key Components

1. **Amazon Cognito**: Handles user authentication and role-based access control (RBAC). Provides JWT tokens for API authorization.
2. **Amazon S3 + CloudFront**: Hosts the static React frontend for global, low-latency access.
3. **Amazon API Gateway**: Routes HTTP requests to Lambda functions and validates Cognito JWT tokens.
4. **AWS Lambda**: Executes backend logic (registering faces, marking attendance, generating reports).
5. **Amazon DynamoDB**: Stores all application data using a highly efficient single-table design.

## Cost Optimization Strategy

- **Zero Rekognition Cost**: Face detection and comparison happen entirely on the client side using `face-api.js`. The backend only compares 128-d arrays (embeddings).
- **Serverless Compute**: Lambda and API Gateway only charge per request, ensuring no idle server costs.
- **On-Demand Database**: DynamoDB is configured with PAY_PER_REQUEST billing mode.
