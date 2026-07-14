"""
Create Attendance Session Lambda Handler.

Creates a new attendance session for a class.
"""

import logging
from shared.middleware import handle_errors, require_role, parse_body, success, bad_request
from shared.dynamodb import put_item, generate_id, now_iso, Keys
from datetime import datetime, timezone

logger = logging.getLogger()
logger.setLevel(logging.INFO)

@handle_errors
@require_role("FACULTY", "CLASS_INCHARGE")
def handler(event: dict, context) -> dict:
    """
    POST /attendance/session
    """
    body = parse_body(event)
    user = event["_user"]
    
    subject = body.get("subject")
    department = body.get("department")
    year = body.get("year")
    section = body.get("section")
    
    if not all([subject, department, year, section]):
        return bad_request("subject, department, year, section are required")
        
    date = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    session_id = generate_id()
    
    # Construct session object
    pk, sk = Keys.attendance_session(section, date, subject)
    
    session = {
        "PK": pk,
        "SK": sk,
        "id": session_id,
        "subject": subject,
        "department": department,
        "year": year,
        "section": section,
        "facultyId": user["sub"],
        "date": date,
        "startTime": now_iso(),
        "status": "ACTIVE",
        "entityType": "ATTENDANCE_SESSION"
    }
    
    put_item(session)
    
    return success(session, 201)
