import os
import re
from twilio.rest import Client
from twilio.twiml.voice_response import VoiceResponse

TWILIO_SID = os.getenv("TWILIO_SID")
TWILIO_AUTH_TOKEN = os.getenv("TWILIO_AUTH_TOKEN")
TWILIO_PHONE_NUMBER = os.getenv("TWILIO_PHONE_NUMBER")

def normalize_number(num):
    """Ensure number is in E.164 format."""
    num = re.sub(r'[\s\-()]', '', num) # Remove spaces and common separators
    if not num.startswith('+'):
        if len(num) == 10:
            return f"+91{num}"
        elif num.startswith('91') and len(num) == 12:
            return f"+{num}"
    return num

def initiate_call(user_number, target_number, base_url):
    """
    Step 1: Call the user (Person A).
    Twilio will call user_number and once answered, hit the callback_url.
    """
    if not all([TWILIO_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER]):
        raise ValueError("Twilio credentials missing. Please check your environment variables.")

    client = Client(TWILIO_SID, TWILIO_AUTH_TOKEN)
    
    normalized_user = normalize_number(user_number)
    normalized_target = normalize_number(target_number)
    normalized_from = normalize_number(TWILIO_PHONE_NUMBER)
    
    # Use /voice as the callback path
    final_base_url = (os.getenv("APP_URL") or base_url).rstrip('/')
    callback_url = f"{final_base_url}/voice?target={target_num if 'target_num' in locals() else normalized_target}"
    
    print(f"[Twilio] Initiating bridge: User({normalized_user}) -> Proxy({normalized_from}) -> Target({normalized_target})")
    print(f"[Twilio] Callback URL (TwiML): {callback_url}")

    try:
        call = client.calls.create(
            url=callback_url,
            to=normalized_user,
            from_=normalized_from
        )
        print(f"[Twilio] Call created successfully. SID: {call.sid}")
        return call.sid
    except Exception as e:
        print(f"[Twilio] Failed to create call: {str(e)}")
        raise e

def get_bridge_twiml(target_number):
    """
    Step 2: Return TwiML to bridge to Person B.
    """
    response = VoiceResponse()
    
    # Normalize the from number for callerId
    normalized_from = normalize_number(TWILIO_PHONE_NUMBER)

    response.say("Connecting you to your target via Traceless Proxy.")
    
    # Step 2: Bridge to the target
    # The callerId MUST be your Twilio number for the proxy to work
    dial = response.dial(caller_id=normalized_from)
    dial.number(target_number)
    
    return str(response)
