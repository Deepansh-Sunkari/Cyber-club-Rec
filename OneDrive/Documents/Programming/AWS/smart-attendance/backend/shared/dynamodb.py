"""
DynamoDB Helper — Single-table design utilities.

Provides typed access patterns for the SmartAttendance DynamoDB table.
All entity operations go through this module to ensure consistent
key construction and query patterns.
"""

import os
import uuid
from datetime import datetime, timezone
from typing import Any

import boto3
from boto3.dynamodb.conditions import Key, Attr

# ─── Configuration ────────────────────────────────────────────

TABLE_NAME = os.environ.get("DYNAMODB_TABLE", "SmartAttendance")
AWS_REGION = os.environ.get("AWS_REGION", "ap-south-1")

dynamodb = boto3.resource("dynamodb", region_name=AWS_REGION)
table = dynamodb.Table(TABLE_NAME)


# ─── ID Generation ────────────────────────────────────────────

def generate_id(prefix: str = "") -> str:
    """Generate a unique ID with optional prefix."""
    uid = uuid.uuid4().hex[:12]
    return f"{prefix}{uid}" if prefix else uid


def now_iso() -> str:
    """Return current UTC timestamp in ISO 8601 format."""
    return datetime.now(timezone.utc).isoformat()


# ─── CRUD Operations ─────────────────────────────────────────

def put_item(item: dict[str, Any]) -> dict:
    """Insert or replace an item in the table."""
    table.put_item(Item=item)
    return item


def get_item(pk: str, sk: str) -> dict | None:
    """Get a single item by primary key (PK + SK)."""
    response = table.get_item(Key={"PK": pk, "SK": sk})
    return response.get("Item")


def query_items(
    pk: str,
    sk_prefix: str | None = None,
    index: str | None = None,
    limit: int = 50,
    last_key: dict | None = None,
    scan_forward: bool = True,
) -> dict:
    """
    Query items by partition key with optional sort key prefix.
    
    Args:
        pk: Partition key value
        sk_prefix: Sort key prefix for begins_with condition
        index: GSI name (None for main table)
        limit: Max items to return
        last_key: Pagination cursor from previous query
        scan_forward: True for ascending, False for descending
    
    Returns:
        Dict with 'items' list and optional 'last_key' for pagination
    """
    # Determine which key names to use
    if index:
        pk_name = f"GSI1PK" if "1" in index else "GSI2PK"
        sk_name = f"GSI1SK" if "1" in index else "GSI2SK"
    else:
        pk_name = "PK"
        sk_name = "SK"
    
    # Build key condition
    key_condition = Key(pk_name).eq(pk)
    if sk_prefix:
        key_condition = key_condition & Key(sk_name).begins_with(sk_prefix)
    
    # Build query parameters
    params: dict[str, Any] = {
        "KeyConditionExpression": key_condition,
        "Limit": limit,
        "ScanIndexForward": scan_forward,
    }
    
    if index:
        params["IndexName"] = index
    
    if last_key:
        params["ExclusiveStartKey"] = last_key
    
    response = table.query(**params)
    
    result = {"items": response.get("Items", [])}
    
    if "LastEvaluatedKey" in response:
        result["last_key"] = response["LastEvaluatedKey"]
        result["has_more"] = True
    else:
        result["has_more"] = False
    
    return result


def update_item(
    pk: str,
    sk: str,
    updates: dict[str, Any],
) -> dict:
    """
    Update specific attributes of an item.
    
    Args:
        pk: Partition key value
        sk: Sort key value
        updates: Dict of attribute names to new values
    
    Returns:
        Updated item attributes
    """
    # Build update expression dynamically
    update_parts = []
    expr_names = {}
    expr_values = {}
    
    for i, (key, value) in enumerate(updates.items()):
        alias = f"#attr{i}"
        placeholder = f":val{i}"
        update_parts.append(f"{alias} = {placeholder}")
        expr_names[alias] = key
        expr_values[placeholder] = value
    
    # Always update the updatedAt timestamp
    update_parts.append("#updatedAt = :updatedAt")
    expr_names["#updatedAt"] = "updatedAt"
    expr_values[":updatedAt"] = now_iso()
    
    response = table.update_item(
        Key={"PK": pk, "SK": sk},
        UpdateExpression="SET " + ", ".join(update_parts),
        ExpressionAttributeNames=expr_names,
        ExpressionAttributeValues=expr_values,
        ReturnValues="ALL_NEW",
    )
    
    return response.get("Attributes", {})


def delete_item(pk: str, sk: str) -> None:
    """Delete an item by primary key."""
    table.delete_item(Key={"PK": pk, "SK": sk})


def batch_write(items: list[dict[str, Any]]) -> None:
    """
    Batch write up to 25 items at a time.
    Automatically handles chunking for larger lists.
    """
    with table.batch_writer() as batch:
        for item in items:
            batch.put_item(Item=item)


# ─── Entity-Specific Key Builders ────────────────────────────

class Keys:
    """Centralized key construction for the single-table design."""
    
    @staticmethod
    def college(college_id: str) -> tuple[str, str]:
        return f"COLLEGE#{college_id}", "META"
    
    @staticmethod
    def department(college_id: str, dept_id: str) -> tuple[str, str]:
        return f"COLLEGE#{college_id}", f"DEPT#{dept_id}"
    
    @staticmethod
    def course(dept_id: str, course_id: str) -> tuple[str, str]:
        return f"DEPT#{dept_id}", f"COURSE#{course_id}"
    
    @staticmethod
    def subject(course_id: str, subject_id: str) -> tuple[str, str]:
        return f"COURSE#{course_id}", f"SUBJECT#{subject_id}"
    
    @staticmethod
    def user(user_id: str) -> tuple[str, str]:
        return f"USER#{user_id}", "META"
    
    @staticmethod
    def attendance_session(section_id: str, date: str, subject_id: str) -> tuple[str, str]:
        return f"SEC#{section_id}", f"SESSION#{date}#{subject_id}"
    
    @staticmethod
    def attendance_record(session_id: str, student_id: str) -> tuple[str, str]:
        return f"ATT#{session_id}", f"STUDENT#{student_id}"
    
    @staticmethod
    def leave(user_id: str, date: str, leave_id: str) -> tuple[str, str]:
        return f"USER#{user_id}", f"LEAVE#{date}#{leave_id}"
    
    @staticmethod
    def notification(user_id: str, timestamp: str) -> tuple[str, str]:
        return f"USER#{user_id}", f"NOTIF#{timestamp}"
    
    @staticmethod
    def face_data(user_id: str, face_id: str) -> tuple[str, str]:
        return f"USER#{user_id}", f"FACE#{face_id}"
    
    @staticmethod
    def audit_log(date: str, timestamp: str, log_id: str) -> tuple[str, str]:
        return f"AUDIT#{date}", f"{timestamp}#{log_id}"
