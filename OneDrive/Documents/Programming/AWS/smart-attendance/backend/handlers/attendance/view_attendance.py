"""
View Attendance Lambda Handler.

Returns attendance records for a student or class.
"""

import logging
from shared.middleware import handle_errors, require_role, success, bad_request, get_path_param, get_query_param
from shared.dynamodb import query_items

logger = logging.getLogger()
logger.setLevel(logging.INFO)

@handle_errors
@require_role("STUDENT", "FACULTY", "CLASS_INCHARGE", "HOD", "PRINCIPAL")
def handler(event: dict, context) -> dict:
    """
    GET /attendance/student/{id}
    GET /attendance/class/{id}
    """
    path = event.get("rawPath", "")
    
    if "/attendance/student/" in path:
        student_id = get_path_param(event, "id")
        # Ensure student is requesting their own or has higher privileges
        user = event["_user"]
        if user["role"] == "STUDENT" and user["sub"] != student_id:
            return bad_request("You can only view your own attendance")
            
        # Query GSI1 to get attendance records for this student
        result = query_items(
            pk=f"USER#{student_id}",
            sk_prefix="ATT#",
            index="GSI1"
        )
        
        records = result.get("items", [])
        
        # Calculate summary
        total = len(records)
        present = sum(1 for r in records if r.get("status") == "PRESENT")
        
        summary = {
            "totalClasses": total,
            "present": present,
            "absent": total - present,
            "percentage": (present / total * 100) if total > 0 else 0
        }
        
        return success({"records": records, "summary": summary})
        
    elif "/attendance/class/" in path:
        # Require faculty or above
        user = event["_user"]
        if user["role"] == "STUDENT":
            return bad_request("Students cannot view class attendance")
            
        class_id = get_path_param(event, "id")
        date = get_query_param(event, "date")
        
        # In a full implementation, we'd query by session ID
        return success({
            "records": [],
            "session": {"id": "dummy_session", "sectionId": class_id, "date": date}
        })
        
    return bad_request("Invalid endpoint")
