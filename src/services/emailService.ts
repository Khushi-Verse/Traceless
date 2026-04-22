import { MailSlurp } from "mailslurp-client";
import axios from "axios";

const { MAILSLURP_API_KEY } = process.env;

export const createProxyInbox = async () => {
  if (!MAILSLURP_API_KEY) throw new Error("MailSlurp API Key missing");
  const mailslurp = new MailSlurp({ apiKey: MAILSLURP_API_KEY });
  return await mailslurp.createInbox();
};

export const getProxyEmails = async (inboxId: string) => {
  if (!MAILSLURP_API_KEY) throw new Error("MailSlurp API Key missing");
  const mailslurp = new MailSlurp({ apiKey: MAILSLURP_API_KEY });
  
  const emails = await mailslurp.getEmails(inboxId);
  
  // Enhance emails with extracted OTPs and links
  const enhancedEmails = await Promise.all(emails.map(async (email) => {
    try {
      const fullEmail = await mailslurp.getEmail(email.id);
      const body = fullEmail.body || "";
      
      // Regex for OTP (4-8 digits)
      const otpMatch = body.match(/\b\d{4,8}\b/);
      
      // Regex for links
      const linkMatch = body.match(/https?:\/\/[^\s"<>]+/g);
      
      // Smart Detection (Priority)
      const isPriority = /otp|verify|code|confirm/i.test(email.subject || "");
      
      return {
        ...email,
        body: body,
        extractedOtp: otpMatch ? otpMatch[0] : null,
        extractedLinks: linkMatch || [],
        isPriority: isPriority
      };
    } catch (e) {
      console.error(`Error fetching email ${email.id}:`, e);
      return {
        ...email,
        body: "Error loading content",
        extractedOtp: null,
        extractedLinks: [],
        isPriority: false,
        error: true
      };
    }
  }));

  // Smart Sorting (Latest first)
  return enhancedEmails.sort((a: any, b: any) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
};
