import twilio from "twilio";

const { TWILIO_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER, APP_URL } = process.env;

export const initiateCall = async (userNumber: string, targetNumber: string, baseUrl: string) => {
  if (!TWILIO_SID || !TWILIO_AUTH_TOKEN || !TWILIO_PHONE_NUMBER) {
    throw new Error("Twilio credentials missing. Please check your environment variables.");
  }

  const client = twilio(TWILIO_SID, TWILIO_AUTH_TOKEN);

  // Normalize numbers
  const normalize = (num: string) => {
    num = num.replace(/\s+/g, "").replace(/[-()]/g, ""); // Remove spaces and separators
    if (num.startsWith("+")) return num;
    if (num.length === 10) return "+91" + num;
    if (num.length === 12 && num.startsWith("91")) return "+" + num;
    // Fallback: if it's already 12-13 digits, it might be international without +
    if (num.length >= 10 && !num.startsWith("+")) return "+" + num;
    return num;
  };

  const normalizedUser = normalize(userNumber);
  const normalizedTarget = normalize(targetNumber);
  const normalizedFrom = normalize(TWILIO_PHONE_NUMBER!);

  console.log(`[Twilio] Initiating bridge: User(${normalizedUser}) -> Proxy(${normalizedFrom}) -> Target(${normalizedTarget})`);

  // Step 1: Call the user
  // Use /voice as the callback path (consistent with user request)
  const finalBaseUrl = (APP_URL || baseUrl).replace(/\/$/, ""); 
  const callbackUrl = `${finalBaseUrl}/voice?target=${encodeURIComponent(normalizedTarget)}`;
  
  console.log(`[Twilio] Callback URL (TwiML): ${callbackUrl}`);

  try {
    const call = await client.calls.create({
      url: callbackUrl,
      to: normalizedUser,
      from: normalizedFrom,
    });

    console.log(`[Twilio] Call created successfully. SID: ${call.sid}`);
    return call.sid;
  } catch (error: any) {
    console.error(`[Twilio] Failed to create call: ${error.message}`);
    throw error;
  }
};

export const generateConnectTwiML = (targetNumber: string) => {
  const VoiceResponse = twilio.twiml.VoiceResponse;
  const response = new VoiceResponse();
  
  console.log(`[Twilio] Returning TwiML <Dial>${targetNumber}</Dial>`);

  // Using the absolute minimalist TwiML as requested by the user
  // However, we include callerId since it's usually required for trial proxying
  const from = TWILIO_PHONE_NUMBER?.replace(/\s+/g, "").replace(/[-()]/g, "");
  const normalizedFrom = from?.startsWith("+") ? from : "+" + from;

  response.dial({ callerId: normalizedFrom }, targetNumber);
  
  return response.toString();
};
