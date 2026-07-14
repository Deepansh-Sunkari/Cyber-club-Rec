"""
SmartAttend Backend — Lambda Shared Utilities

Common middleware, response builders, and decorators used across all Lambda handlers.
"""

import json
import logging
import traceback
from functools import wraps
from typing import Any, Callable

logger = logging.getLogger()
logger.setLevel(logging.INFO)


# ─── Standard API Response Builder ────────────────────────────

def api_response(status_code: int, body: dict | list | None = None, error: str | None = None) -> dict:
    """
    Build a standardized API Gateway response.
    
    Args:
        status_code: HTTP status code
        body: Response data (will be JSON serialized)
        error: Error message if applicable
    
    Returns:
        API Gateway compatible response dict
    """
    response_body: dict[str, Any] = {"success": status_code < 400}

    if body is not None:
        response_body["data"] = body
    
    if error:
        response_body["error"] = {"code": f"HTTP_{status_code}", "message": error}

    return {
        "statusCode": status_code,
        "headers": {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",  # Restrict in production
            "Access-Control-Allow-Headers": "Content-Type,Authorization",
            "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
        },
        "body": json.dumps(response_body, default=str),
    }


def success(data: dict | list | None = None, status_code: int = 200) -> dict:
    """Return a successful response."""
    return api_response(status_code, body=data)


def created(data: dict | None = None) -> dict:
    """Return a 201 Created response."""
    return api_response(201, body=data)


def bad_request(message: str = "Invalid request") -> dict:
    """Return a 400 Bad Request response."""
    return api_response(400, error=message)


def unauthorized(message: str = "Unauthorized") -> dict:
    """Return a 401 Unauthorized response."""
    return api_response(401, error=message)


def forbidden(message: str = "Forbidden") -> dict:
    """Return a 403 Forbidden response."""
    return api_response(403, error=message)


def not_found(message: str = "Resource not found") -> dict:
    """Return a 404 Not Found response."""
    return api_response(404, error=message)


def server_error(message: str = "Internal server error") -> dict:
    """Return a 500 Internal Server Error response."""
    return api_response(500, error=message)


# ─── Error Handling Decorator ─────────────────────────────────

def handle_errors(func: Callable) -> Callable:
    """
    Decorator that wraps Lambda handlers with standardized error handling.
    Catches all exceptions and returns proper API responses.
    
    Usage:
        @handle_errors
        def handler(event, context):
            ...
    """
    @wraps(func)
    def wrapper(event: dict, context: Any) -> dict:
        try:
            return func(event, context)
        except ValueError as e:
            logger.warning(f"Validation error: {e}")
            return bad_request(str(e))
        except PermissionError as e:
            logger.warning(f"Permission denied: {e}")
            return forbidden(str(e))
        except LookupError as e:
            logger.warning(f"Not found: {e}")
            return not_found(str(e))
        except Exception as e:
            logger.error(f"Unhandled error: {e}\n{traceback.format_exc()}")
            return server_error("An unexpected error occurred")
    
    return wrapper


# ─── RBAC Decorator ───────────────────────────────────────────

def require_role(*allowed_roles: str) -> Callable:
    """
    Decorator that enforces role-based access control.
    Extracts the user's role from Cognito JWT claims and validates
    against the allowed roles list.
    
    Usage:
        @require_role("SUPER_ADMIN", "PRINCIPAL")
        def handler(event, context):
            ...
    """
    def decorator(func: Callable) -> Callable:
        @wraps(func)
        def wrapper(event: dict, context: Any) -> dict:
            # Extract claims from Cognito authorizer
            claims = (
                event.get("requestContext", {})
                .get("authorizer", {})
                .get("claims", {})
            )
            
            user_role = claims.get("custom:role", "")
            
            if user_role not in allowed_roles:
                logger.warning(
                    f"Access denied: role '{user_role}' not in {allowed_roles}"
                )
                return forbidden(
                    f"Access denied. Required role: {', '.join(allowed_roles)}"
                )
            
            # Inject parsed claims into event for downstream use
            event["_user"] = {
                "sub": claims.get("sub", ""),
                "email": claims.get("email", ""),
                "role": user_role,
                "college_id": claims.get("custom:collegeId", ""),
                "department_id": claims.get("custom:departmentId", ""),
                "name": claims.get("name", ""),
            }
            
            return func(event, context)
        
        return wrapper
    return decorator


# ─── Request Body Parser ─────────────────────────────────────

def parse_body(event: dict) -> dict:
    """
    Parse the JSON body from an API Gateway event.
    Handles both direct JSON and base64-encoded bodies.
    
    Raises:
        ValueError: If body is missing or invalid JSON
    """
    body = event.get("body")
    
    if not body:
        raise ValueError("Request body is required")
    
    if isinstance(body, str):
        try:
            return json.loads(body)
        except json.JSONDecodeError:
            raise ValueError("Invalid JSON in request body")
    
    return body


def get_path_param(event: dict, param: str) -> str:
    """Extract a path parameter from the event."""
    value = event.get("pathParameters", {}).get(param)
    if not value:
        raise ValueError(f"Missing required path parameter: {param}")
    return value


def get_query_param(event: dict, param: str, default: str | None = None) -> str | None:
    """Extract a query string parameter from the event."""
    return event.get("queryStringParameters", {}).get(param, default)
