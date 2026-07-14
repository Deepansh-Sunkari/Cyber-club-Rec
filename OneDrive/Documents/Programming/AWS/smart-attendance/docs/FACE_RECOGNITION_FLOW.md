# Face Recognition Flow

The application performs face recognition on the client side (in the browser) using `face-api.js` to ensure zero AWS Rekognition costs.

## 1. Registration Flow

```mermaid
sequenceDiagram
    actor Student
    participant Browser as Web App (face-api.js)
    participant API as API Gateway + Lambda
    participant DB as DynamoDB

    Student->>Browser: Open Registration Page
    Browser->>Browser: Load face-api.js models (6MB cache)
    Browser->>Student: Request webcam permission
    Student-->>Browser: Grants permission
    
    Browser->>Browser: Detect face & extract 128-d embedding
    Browser->>API: POST /face/register (embedding, JWT)
    API->>DB: Store embedding in User record
    DB-->>API: Success
    API-->>Browser: Success
    Browser-->>Student: Show Success Message
```

## 2. Verification (Attendance) Flow

```mermaid
sequenceDiagram
    actor Faculty
    participant Browser as Web App (face-api.js)
    actor Student
    participant API as API Gateway + Lambda
    participant DB as DynamoDB

    Faculty->>Browser: Start Attendance Session
    Browser->>Browser: Load face-api.js models
    
    loop For each student
        Student->>Browser: Steps in front of camera
        Browser->>Browser: Detect face & extract 128-d embedding
        Browser->>Browser: Compare against all registered embeddings (Euclidean distance)
        
        alt Match Found (Distance < 0.6)
            Browser->>API: POST /attendance/mark (studentId, confidence)
            API->>DB: Store attendance record
            API-->>Browser: Success
            Browser-->>Faculty: Show "Student Present"
        else No Match
            Browser-->>Faculty: Show "Not Recognized"
        end
    end
```

## Client-Side Processing Advantages

1. **Cost Savings**: $0 spent on AWS Rekognition ($0.001 per image adds up quickly for a whole college).
2. **Privacy**: Raw video/images never leave the student's device. Only mathematical representations (embeddings) are sent to the server.
3. **Latency**: Detection and matching happen in real-time (~30fps) without waiting for network round-trips.
