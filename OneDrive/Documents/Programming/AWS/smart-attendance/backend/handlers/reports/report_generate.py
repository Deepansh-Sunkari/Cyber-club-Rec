"""
Report Generate Lambda Handler.

Generates attendance reports for students or classes.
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
    GET /reports/{id}
    """
    student_id = get_path_param(event, "id")
    
    # Very simplified reporting logic - real logic would aggregate across subjects
    
    # Query GSI1 to get attendance records for this student
    result = query_items(
        pk=f"USER#{student_id}",
        sk_prefix="ATT#",
        index="GSI1"
    )
    
    records = result.get("items", [])
    total = len(records)
    present = sum(1 for r in records if r.get("status") == "PRESENT")
    
    return success({
        "student": {"id": student_id, "name": "Student Name", "department": "CSE"},
        "summary": {
            "totalClasses": total,
            "present": present,
            "absent": total - present,
            "late": 0,
            "percentage": (present / total * 100) if total > 0 else 0
        },
        "subjectWise": [],
        "records": records
    })
