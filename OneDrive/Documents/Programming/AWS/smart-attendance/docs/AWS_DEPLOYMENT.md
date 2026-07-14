# AWS Academy Learner Lab Deployment Guide

This guide walks you through deploying the Smart Attendance backend manually using the AWS Management Console, specifically tailored for the restricted **AWS Academy Learner Lab** environment.

Since AWS Academy blocks `CDK bootstrap` and heavily restricts IAM roles (preventing tools like Serverless Framework from creating IAM roles automatically), manual deployment is the most reliable path.

## 1. Prerequisites

1. Start your AWS Academy Learner Lab.
2. Click **AWS Details** and open the **AWS Console**.
3. Note your AWS Region (usually `us-east-1` or `us-west-2` for Learner Labs).

## 2. Amazon DynamoDB

1. Go to **DynamoDB** -> **Tables** -> **Create table**.
2. **Table name**: `SmartAttendance`
3. **Partition key**: `PK` (String)
4. **Sort key**: `SK` (String)
5. **Table settings**: Customize settings.
   - **Read/write capacity mode**: On-demand (PAY_PER_REQUEST)
   - **Global secondary indexes**: Create one index.
     - **Partition key**: `GSI1PK` (String)
     - **Sort key**: `GSI1SK` (String)
     - **Index name**: `GSI1`
6. Click **Create table**.

## 3. Amazon S3

1. Go to **S3** -> **Create bucket**.
2. **Bucket name**: `smart-attendance-faces-yourname` (Must be globally unique)
3. Uncheck "Block all public access" if you want frontend assets hosted here, or keep it checked for just the faces temp bucket.
4. Click **Create bucket**.

## 4. Amazon Cognito

1. Go to **Cognito** -> **User Pools** -> **Create user pool**.
2. **Sign-in options**: Email.
3. **Password policy**: Default or custom (min 8 chars, 1 number, etc.).
4. **MFA**: Optional.
5. **User pool name**: `SmartAttendanceUsers`
6. **App client name**: `smart-attendance-web` (No client secret).
7. Create Pool. Note the **User Pool ID** and **App Client ID**.

## 5. AWS Lambda

For each Lambda function (e.g., `mark_attendance`, `create_session`):
1. Go to **Lambda** -> **Create function**.
2. Choose **Author from scratch**.
3. **Function name**: e.g., `SmartAttend-MarkAttendance`
4. **Runtime**: Python 3.9+
5. **Execution role**: Use existing role (LabRole) provided by AWS Academy.
6. Click **Create function**.
7. In the Code source area, upload a `.zip` file of your python code.
   *(Zip the contents of `backend/handlers/...` along with the `shared/` folder).*
8. Under **Configuration** -> **Environment variables**, add:
   - `DYNAMODB_TABLE`: `SmartAttendance`

## 6. Amazon API Gateway

1. Go to **API Gateway** -> **Build HTTP API**.
2. **Integrations**: Add integration -> Lambda -> Select your function (e.g., `SmartAttend-MarkAttendance`).
3. **API name**: `SmartAttendanceAPI`
4. **Configure routes**:
   - Method: `POST`
   - Resource path: `/attendance/mark`
   - Integration target: `SmartAttend-MarkAttendance`
5. Repeat for all other functions.
6. **Authorization**:
   - Go to Authorization -> Create and attach a **Cognito User Pool Authorizer**.
7. Deploy the API and note the **Invoke URL**.

## 7. Frontend Environment

Create a `.env` file in the root of your project:

```env
VITE_AWS_REGION=us-east-1
VITE_COGNITO_USER_POOL_ID=us-east-1_xxxxxxxxx
VITE_COGNITO_CLIENT_ID=xxxxxxxxxxxxxxxxxxxxxx
VITE_API_ENDPOINT=https://xxxxxxx.execute-api.us-east-1.amazonaws.com
VITE_S3_BUCKET_NAME=smart-attendance-faces-yourname
```

Run `npm run build` and deploy the `dist/` folder to S3/CloudFront.
