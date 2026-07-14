"""
Face Verify Lambda Handler.

Compares a submitted embedding against a stored embedding using Euclidean distance.
This serves as a server-side fallback or validation.
"""

import logging
import math
from shared.middleware import handle_errors, require_role, parse_body, success, bad_request, not_found
from shared.dynamodb import get_item, Keys

logger = logging.getLogger()
logger.setLevel(logging.INFO)

MATCH_THRESHOLD = 0.6  # Standard distance threshold for face-api.js embeddings

def euclidean_distance(emb1: list[float], emb2: list[float]) -> float:
    if len(emb1) != len(emb2):
        return float('inf')
    
    sum_squared = sum((a - b) ** 2 for a, b in zip(emb1, emb2))
    return math.sqrt(sum_squared)

@handle_errors
@require_role("CLASS_INCHARGE", "FACULTY", "STUDENT")
def handler(event: dict, context) -> dict:
    """
    POST /face/verify
    """
    body = parse_body(event)
    
    student_id = body.get("student_id")
    embedding = body.get("embedding")
    
    if not student_id or not embedding or not isinstance(embedding, list):
        return bad_request("student_id and embedding are required")
        
    # Get stored embedding
    pk, sk = Keys.user(student_id)
    student = get_item(pk, sk)
    
    if not student:
        return not_found("Student not found")
        
    stored_embedding = student.get("faceEmbedding")
    if not stored_embedding:
        return not_found("Student has no registered face")
        
    # Compare
    distance = euclidean_distance(embedding, stored_embedding)
    matched = distance < MATCH_THRESHOLD
    
    # Calculate confidence percentage
    confidence = max(0, min(100, (1 - distance) * 100))
    
    return success({
        "matched": matched,
        "distance": round(distance, 4),
        "confidence": round(confidence, 1)
    })
