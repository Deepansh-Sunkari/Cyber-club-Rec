import os
import re

COLLEGE_DOMAIN = os.environ.get("COLLEGE_DOMAIN", "college.edu")

def handler(event, context):
    """
    Cognito PreSignUp Trigger
    Validates that the user's email ends with the allowed college domain.
    """
    email = event['request']['userAttributes'].get('email', '')
    
    if not email.endswith(f"@{COLLEGE_DOMAIN}"):
        raise Exception(f"Registration is restricted to {COLLEGE_DOMAIN} email addresses.")
        
    # Auto-confirm the user for testing purposes, or let Cognito handle verification
    event['response']['autoConfirmUser'] = False
    event['response']['autoVerifyEmail'] = False
    
    return event
