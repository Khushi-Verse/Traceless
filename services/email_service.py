import os
import re
import requests
from mailslurp_client import ApiClient, Configuration, InboxControllerApi, EmailControllerApi

MAILSLURP_API_KEY = os.getenv("MAILSLURP_API_KEY")

configuration = Configuration()
configuration.api_key['x-api-key'] = MAILSLURP_API_KEY

def generate_disposable_inbox():
    with ApiClient(configuration) as api_client:
        inbox_controller = InboxControllerApi(api_client)
        return inbox_controller.create_inbox()

def fetch_inbox_emails(inbox_id):
    with ApiClient(configuration) as api_client:
        inbox_controller = InboxControllerApi(api_client)
        email_controller = EmailControllerApi(api_client)
        
        # Get simplified email list
        emails = inbox_controller.get_emails(inbox_id)
        
        enhanced_emails = []
        for email in emails:
            # We fetch full email to get body and metadata
            full_email = email_controller.get_email(email.id)
            body = full_email.body or ""
            
            # 8. OTP Extraction (Regex 4-8 digits)
            otp_match = re.search(r'\b\d{4,8}\b', body)
            
            # 9. Verification Link Extraction
            links = re.findall(r'https?://[^\s"<>]+', body)
            
            # 10. Smart Detection
            is_priority = any(keyword in (email.subject or "").lower() for keyword in ["otp", "verify", "code", "confirm"])
            
            enhanced_emails.append({
                "id": email.id,
                "subject": email.subject,
                "from": full_email.from_,
                "body": body,
                "createdAt": full_email.created_at.isoformat() if full_email.created_at else None,
                "otp": otp_match.group(0) if otp_match else None,
                "links": links,
                "isPriority": is_priority
            })
            
        # 6. Smart Sorting (Latest first)
        enhanced_emails.sort(key=lambda x: x.get("createdAt", ""), reverse=True)
        return enhanced_emails

def get_single_email(email_id):
    with ApiClient(configuration) as api_client:
        email_controller = EmailControllerApi(api_client)
        return email_controller.get_email(email_id)

def follow_link(url):
    """Opens link to trigger verification"""
    try:
        response = requests.get(url, timeout=10, allow_redirects=True)
        return {"success": True, "final_url": response.url}
    except Exception as e:
        return {"success": False, "error": str(e)}
