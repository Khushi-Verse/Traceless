import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import axios from "axios";
import cors from "cors";

// Services
import * as twilioService from "./src/services/twilioService.js";
import * as emailService from "./src/services/emailService.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: false }));

  // Logging Middleware
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
  });

  // --- API Routes ---

  // Status check for API keys
  app.get("/api/status", (req, res) => {
    res.json({
      twilio: !!process.env.TWILIO_SID && !!process.env.TWILIO_AUTH_TOKEN && !!process.env.TWILIO_PHONE_NUMBER,
      mailslurp: !!process.env.MAILSLURP_API_KEY,
      serper: !!process.env.SERPER_API_KEY,
      env: process.env.NODE_ENV
    });
  });

  // 1. Identity Proxy: Call Masking (Twilio Voice Bridging)
  app.post("/call", async (req, res) => {
    const { userNumber, targetNumber } = req.body;
    
    if (!userNumber || !targetNumber) {
      return res.status(400).json({ error: "Both user and target numbers are required" });
    }

    // Determine base URL for Twilio callback
    const protocol = req.headers["x-forwarded-proto"] || req.protocol;
    const host = req.headers["host"];
    const baseUrl = `${protocol}://${host}`;

    try {
      const callSid = await twilioService.initiateCall(userNumber, targetNumber, baseUrl);
      res.json({ success: true, callSid });
    } catch (error: any) {
      console.error("Twilio Error:", error);
      
      if (error.code === 21211 || error.code === 21608 || error.code === 21219 || (error.message && error.message.includes("unverified"))) {
        return res.status(400).json({ 
          error: "Unverified Number: Twilio trial accounts can only call numbers that have been manually verified in the Twilio Console." 
        });
      }

      res.status(500).json({ error: error.message });
    }
  });

  // TwiML Voice Callback for Call Bridging
  app.post("/voice", (req, res) => {
    console.log("[Twilio Webhook] /voice endpoint triggered");
    console.log("[Twilio Webhook] Params:", req.query);
    console.log("[Twilio Webhook] Body:", req.body);

    const target = req.query.target as string;
    if (!target) {
      console.error("[Twilio Webhook] FATAL: Target number missing in query params");
      return res.status(400).send("Target number missing");
    }

    console.log(`[Twilio Webhook] Generating TwiML bridge for target: ${target}`);
    const twiml = twilioService.generateConnectTwiML(target);
    
    res.setHeader("Content-Type", "text/xml");
    res.status(200).send(twiml);
  });

  // 2. Identity Proxy: Email Proxy (MailSlurp)
  app.post("/api/generate-email", async (req, res) => {
    try {
      const inbox = await emailService.createProxyInbox();
      res.json({ id: inbox.id, emailAddress: inbox.emailAddress });
    } catch (error: any) {
      console.error("MailSlurp Error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/get-emails/:inboxId", async (req, res) => {
    const { inboxId } = req.params;
    try {
      const emails = await emailService.getProxyEmails(inboxId);
      res.json(emails);
    } catch (error: any) {
      console.error("MailSlurp Error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // 3. Footprint Auditor: Unified Audit Engine
  app.post("/api/audit-footprint", async (req, res) => {
    const { query, type } = req.body; // type: 'username' | 'email' | 'phone'
    const { SERPER_API_KEY } = process.env;

    if (!SERPER_API_KEY) {
      return res.status(500).json({ error: "Serper API Key missing" });
    }

    try {
      console.log(`[Audit] Executing strict audit for ${type}: ${query}`);
      
      const results: any = {
        scanResults: [],
        pdfs: [],
        mentions: [],
        exposure: [],
        riskScore: 0,
        riskLevel: "LOW",
        confidenceLevel: 0,
        insights: [],
      };

      // --- Part A: Mandatory Strict Platform Scan (USERNAME ONLY) ---
      let scanResults: any[] = [];
      const username = query.includes("@") ? query.split("@")[0] : query;
      
      if (type === "username") {
        const platforms = [
          { 
            name: "Instagram", 
            url: `https://www.instagram.com/${username}/`, 
            notFound: ["sorry, this page isn't available", "page not found", "account doesn't exist"],
            loginRequired: ["log in to instagram", "login", "authwall"],
            confidence: "HIGH"
          },
          { 
            name: "GitHub", 
            url: `https://github.com/${username}`, 
            notFound: ["not found", "404"],
            loginRequired: [], 
            confidence: "HIGH"
          },
          { 
            name: "X", 
            url: `https://twitter.com/${username}`, 
            notFound: [
              "this account doesn’t exist", 
              "something went wrong", 
              "try again", 
              "page doesn’t exist",
              "user not found"
            ],
            loginRequired: ["log in to twitter", "log in to x", "protected-content", "sign in"],
            confidence: "HIGH"
          },
          { 
            name: "LinkedIn", 
            url: `https://www.linkedin.com/in/${username}`, 
            notFound: ["page not found", "not-found", "404"],
            loginRequired: ["sign in to view", "join linkedin", "authwall", "login to see"],
            confidence: "MEDIUM"
          },
          { 
            name: "Facebook", 
            url: `https://www.facebook.com/${username}`, 
            notFound: ["this content isn't available", "not found", "title>error", "page is not available", "content isn't available"],
            loginRequired: ["log in or sign up", "must log in", "security check", "robot"],
            confidence: "MEDIUM"
          }
        ];

        scanResults = await Promise.all(
          platforms.map(async (platform) => {
            try {
              const response = await axios.get(platform.url, {
                headers: {
                  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36",
                },
                timeout: 7000,
                validateStatus: (status) => status < 500 || status === 999,
                responseType: "text"
              });

              const html = ((response.data as string) || "").toLowerCase();
              
              // Debugging log for development
              console.log(`[Debug] ${platform.name} check: Status ${response.status}, HTML Sample: ${html.substring(0, 200).replace(/\n/g, "")}`);

              // 1. Check if Definitely Not Found
              if (
                response.status === 404 || 
                (platform.name === "Facebook" && response.status === 400) ||
                platform.notFound.some(sign => html.includes(sign))
              ) {
                console.log(`[Reason] ${platform.name} marked NOT FOUND: Indicator or Status matched.`);
                return { name: platform.name, status: "NOT FOUND", url: platform.url, privacy: "UNKNOWN", confidence: platform.confidence };
              }

              // 2. Check if Unknown (Login Wall / Redirect / Bot Block)
              if (
                (response.status === 400 && platform.name !== "Facebook") || 
                response.status === 999 || 
                platform.loginRequired.some(sign => html.includes(sign)) ||
                html.includes("security check") ||
                html.includes("robot")
              ) {
                console.log(`[Reason] ${platform.name} marked UNKNOWN: Block/Wall detected (Status: ${response.status}).`);
                return { name: platform.name, status: "UNKNOWN", url: platform.url, privacy: "UNKNOWN", confidence: platform.confidence };
              }

              // 3. Success Check and Privacy Detection
              if (response.status === 200 && html.length > 500) {
                let privacy = "PUBLIC";
                
                // Specific rules for Privacy detection
                if (platform.name === "Instagram") {
                  if (html.includes("this account is private") || html.includes("account_private")) privacy = "PRIVATE";
                } else if (platform.name === "GitHub") {
                  privacy = "PUBLIC";
                } else if (platform.name === "X") {
                  if (html.includes("these posts are protected")) privacy = "PRIVATE";
                  // X is hard to distinguish from search results, defaulting to LIKELY PUBLIC if page loads
                } else if (platform.name === "LinkedIn" || platform.name === "Facebook") {
                  if (html.length < 5000) privacy = "LIKELY PRIVATE"; // Limited content fallback
                }

                console.log(`[Reason] ${platform.name} marked FOUND: Page valid.`);
                return { name: platform.name, status: "FOUND", url: platform.url, privacy, confidence: platform.confidence };
              }

              return { name: platform.name, status: "NOT FOUND", url: platform.url, privacy: "UNKNOWN", confidence: "LOW" };
            } catch (e: any) {
              console.log(`[Reason] ${platform.name} error: ${e.message}`);
              return { name: platform.name, status: "UNKNOWN", url: platform.url, privacy: "UNKNOWN", confidence: "LOW" };
            }
          })
        );
      }
      results.scanResults = scanResults;

      // --- Part B: OSINT Search Integration (Serper.dev) ---
      // Focused username searches
      let searchQueries: string[] = [`"${query}"`];
      
      if (type === "username") {
        searchQueries = [
          `"${query}"`, 
          `"${query}" site:instagram.com`, 
          `"${query}" site:twitter.com`, 
          `"${query}" site:github.com`, 
          `"${query}" filetype:pdf`
        ];
      } else if (type === "email") {
        searchQueries = [`"${query}"`, `"${query}" leak`, `"${query}" filetype:pdf`];
      } else if (type === "phone") {
        searchQueries = [`"${query}"`, `"${query}" contact`, `"${query}" filetype:pdf`];
      }

      const searchPromises = searchQueries.map(async (q) => {
        try {
          const response = await axios.post("https://google.serper.dev/search", { q }, {
            headers: { "X-API-KEY": SERPER_API_KEY, "Content-Type": "application/json" }
          });
          return response.data;
        } catch (e) { return { organic: [] }; }
      });

      const searchData = await Promise.all(searchPromises);
      const allOrganic = searchData.flatMap(d => d.organic || []);
      
      const uniqueLinks = new Map();
      allOrganic.forEach(item => {
        if (!uniqueLinks.has(item.link)) {
          const content = (item.title + " " + item.snippet).toLowerCase();
          // Filter: Only keep results where username/query appears in title or snippet
          if (content.includes(query.toLowerCase())) {
            uniqueLinks.set(item.link, { title: item.title, link: item.link, snippet: item.snippet });
          }
        }
      });
      const allMatches = Array.from(uniqueLinks.values());

      // Evidence Classification
      results.pdfs = allMatches.filter(m => m.link.toLowerCase().endsWith(".pdf") || m.title.toLowerCase().includes("pdf"));
      results.mentions = allMatches.filter(m => !results.pdfs.includes(m));

      // --- Part C: Evidence-Based Data Exposure Detection ---
      const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
      const phoneRegex = /\+?\d{1,4}?[-.\s]?\(?\d{1,3}?\)?[-.\s]?\d{1,4}[-.\s]?\d{1,4}[-.\s]?\d{1,9}/g;

      [...results.pdfs, ...results.mentions].forEach((m: any) => {
        const text = (m.title + " " + m.snippet).toLowerCase();
        
        const foundEmails = text.match(emailRegex);
        const foundPhones = text.match(phoneRegex);
        
        if (foundEmails && type !== "email") {
          results.exposure.push({ type: "Email Leak", data: foundEmails[0], snippet: m.snippet, link: m.link });
        }
        if (foundPhones && type !== "phone") {
          if (foundPhones[0].length > 8) {
            results.exposure.push({ type: "Phone Leak", data: foundPhones[0], snippet: m.snippet, link: m.link });
          }
        }
      });

      // Part D: Strict Risk Engine
      const foundProfiles = results.scanResults.filter((p: any) => p.status === "FOUND");
      const realProfileCount = foundProfiles.length;
      const publicProfiles = foundProfiles.filter((p: any) => p.privacy === "PUBLIC").length;
      const usernameMentions = results.mentions.length;
      const pdfLeaks = results.pdfs.length;
      const emailExposedCount = results.exposure.filter((e: any) => e.type === "Email Leak").length;
      const phoneExposedCount = results.exposure.filter((e: any) => e.type === "Phone Leak").length;

      const score = (realProfileCount * 5) + 
                    (publicProfiles * 15) + 
                    (usernameMentions * 10) +
                    (pdfLeaks * 40) + 
                    (emailExposedCount * 50) + 
                    (phoneExposedCount * 50);

      results.riskScore = Math.min(score, 100);
      
      if (score > 80) results.riskLevel = "HIGH";
      else if (score > 40) results.riskLevel = "MEDIUM";
      else results.riskLevel = "LOW";

      // Global Confidence Level
      results.confidenceLevel = realProfileCount > 0 || pdfLeaks > 0 || results.exposure.length > 0 ? 98 : 70;

      // Smart Evidence-Based Insights
      if (pdfLeaks > 0) results.insights.push("High Risk: Sensitive data detected inside public PDF documents.");
      if (realProfileCount > 1) results.insights.push(`Presence: Verified your identity across ${realProfileCount} social platforms.`);
      if (publicProfiles > 0) results.insights.push("Privacy Warning: Publicly indexable profiles found. Consider restricting visibility.");
      if (usernameMentions > 3) results.insights.push("Digital Footprint: Significant username mentions detected across the indexed web.");
      
      if (results.riskScore === 0) {
        results.riskLevel = "CLEAN";
        results.insights = ["No public presence or exposure found for this input."];
      }

      res.json(results);
    } catch (error: any) {
      console.error("Audit Error:", error);
      res.status(500).json({ error: error.message || "Failed to complete audit" });
    }
  });

  // --- Vite Middleware ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
