"""
Mark Attendance Lambda Handler.

Processes attendance marking requests with client-side face verification results.
No AWS Rekognition is used to keep costs at zero.

Flow:
1. Validate request (session ID, student ID, verification method)
2. Store attendance record in DynamoDB
3. Update session counters
"""

import os
import logging
from datetime import datetime, timezone

from shared.middleware import (
    handle_errors,
    require_role,
    parse_body,
    success,
    bad_request,
)
from shared.dynamodb import (
    get_item,
    put_item,
    now_iso,
    Keys,
)

logger = logging.getLogger()
logger.setLevel(logging.INFO)

@handle_errors
@require_role("CLASS_INCHARGE", "FACULTY")
def handler(event: dict, context) -> dict:
    """
    POST /attendance/mark
    
    Body:
        session_id: str — Active attendance session ID
        student_id: str — Student ID
        status: str - PRESENT, ABSENT, etc.
        verification_method: str - FACE_RECOGNITION or MANUAL
        confidence: float - (optional) confidence score from client side
    """
    body = parse_body(event)
    user = event["_user"]
    
    session_id = body.get("session_id")
    student_id = body.get("student_id")
    status = body.get("status", "PRESENT")
    verification_method = body.get("verification_method", "MANUAL")
    confidence = body.get("confidence", 100.0)
    
    if not session_id or not student_id:
        return bad_request("session_id and student_id are required")
    
    teacher_id = user["sub"]
    
    # ── 1. Check if Already Marked ────────────────────────
    existing_pk, existing_sk = Keys.attendance_record(session_id, student_id)
    existing = get_item(existing_pk, existing_sk)
    
    if existing:
        return bad_request("Attendance already marked for this session")
    
    # ── 2. Store Attendance Record ────────────────────────
    record_pk, record_sk = Keys.attendance_record(session_id, student_id)
    
    attendance_record = {
        "PK": record_pk,
        "SK": record_sk,
        "sessionId": session_id,
        "studentId": student_id,
        "status": status,
        "verificationMethod": verification_method,
        "confidence": confidence,
        "markedAt": now_iso(),
        "markedBy": teacher_id,
        "entityType": "ATTENDANCE_RECORD",
        "GSI1PK": f"USER#{student_id}",
        "GSI1SK": f"ATT#{datetime.now(timezone.utc).strftime('%Y-%m-%d')}#{session_id}",
    }
    
    put_item(attendance_record)
    
    logger.info(
        f"Attendance marked: student={student_id}, "
        f"session={session_id}, status={status}"
    )
    
    return success({
        "matched": True,
        "confidence": confidence,
        "status": status,
        "markedAt": attendance_record["markedAt"],
        "message": "Attendance marked successfully!",
    })
