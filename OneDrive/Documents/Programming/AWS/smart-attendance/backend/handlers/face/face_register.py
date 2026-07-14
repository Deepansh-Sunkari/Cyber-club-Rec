"""
Face Register Lambda Handler.

Stores a student's face embedding generated on the client side.
"""

import logging
from shared.middleware import handle_errors, require_role, parse_body, success, bad_request
from shared.dynamodb import put_item, update_item, now_iso, Keys

logger = logging.getLogger()
logger.setLevel(logging.INFO)

@handle_errors
@require_role("STUDENT")
def handler(event: dict, context) -> dict:
    """
    POST /face/register
    """
    body = parse_body(event)
    user = event["_user"]
    
    student_id = user["sub"]
    embedding = body.get("embedding")
    
    if not embedding or not isinstance(embedding, list) or len(embedding) != 128:
        return bad_request("Valid 128-dimensional embedding is required")
        
    # Store embedding in DynamoDB
    pk, sk = Keys.user(student_id)
    
    try:
        # We update the existing user record with the embedding
        # In a production system, we might store this in a separate FACE record
        # but for simplicity, we add it to the user profile
        update_item(
            pk=pk,
            sk=sk,
            updates={
                "faceEmbedding": embedding,
                "faceRegistered": True,
                "faceRegisteredAt": now_iso()
            }
        )
        
        return success({"success": True, "message": "Face registered successfully"})
    except Exception as e:
        logger.error(f"Error registering face: {e}")
        return bad_request("Failed to register face. User record may not exist.")
