import boto3
import argparse
import os

def register_face(image_path, student_id, college_id, bucket_name, region="ap-south-1"):
    """
    Uploads a reference face image to S3 for Amazon Rekognition to use during attendance.
    """
    if not os.path.exists(image_path):
        print(f"Error: Image {image_path} not found.")
        return

    s3 = boto3.client('s3', region_name=region)
    key = f"faces/{college_id}/{student_id}/registered.jpg"
    
    print(f"Uploading {image_path} to s3://{bucket_name}/{key}...")
    try:
        with open(image_path, "rb") as f:
            s3.put_object(
                Bucket=bucket_name,
                Key=key,
                Body=f,
                ContentType="image/jpeg"
            )
        print("Successfully registered face! You can now test the attendance API.")
    except Exception as e:
        print(f"Failed to upload image: {e}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Register a reference face for a student.")
    parser.add_argument("--image", required=True, help="Path to local JPEG image.")
    parser.add_argument("--student-id", required=True, help="Student ID (must match frontend login).")
    parser.add_argument("--college-id", required=True, help="College ID (must match frontend).")
    parser.add_argument("--bucket", required=True, help="Name of the S3 bucket created by Serverless.")
    
    args = parser.parse_args()
    
    register_face(args.image, args.student_id, args.college_id, args.bucket)
