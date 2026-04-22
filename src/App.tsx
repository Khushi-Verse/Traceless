import React, { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "sonner";
import { toast } from "sonner";
import { 
  Shield, 
  Search, 
  Phone, 
  Mail, 
  User, 
  ExternalLink, 
  AlertTriangle, 
  CheckCircle2, 
  Copy, 
  RefreshCw,
  Fingerprint,
  ShieldCheck,
  Activity,
  Globe,
  Lock,
  Eye,
  Zap,
  Terminal,
  Info
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";
import { Navbar } from "@/components/layout/Navbar";
import { Hero } from "@/components/views/Hero";
import { Dashboard } from "@/components/views/Dashboard";
import { IdentityProxy } from "@/components/views/IdentityProxy";
import { FootprintAuditor } from "@/components/views/FootprintAuditor";

export default function App() {
  const [view, setView] = useState("hero");
  
  // Identity Proxy State
  const [userPhone, setUserPhone] = useState("");
  const [targetPhone, setTargetPhone] = useState("");
  const [isCalling, setIsCalling] = useState(false);
  const [proxyEmail, setProxyEmail] = useState<{ id: string; emailAddress: string } | null>(null);
  const [emails, setEmails] = useState<any[]>([]);
  const [isGeneratingEmail, setIsGeneratingEmail] = useState(false);
  const [isFetchingEmails, setIsFetchingEmails] = useState(false);
  const [sessionExpiry, setSessionExpiry] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState<string>("--:--");
  const [selectedEmail, setSelectedEmail] = useState<any | null>(null);

  // Footprint Auditor State
  const [auditQuery, setAuditQuery] = useState("");
  const [auditType, setAuditType] = useState<"username" | "email" | "phone">("username");
  const [scanResults, setScanResults] = useState<any[]>([]);
  const [searchData, setSearchData] = useState<{ riskScore: number, riskFactors: string[], scanResults: any[], mentions: any[], exposure: any[], pdfs: any[], insights: string[] } | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [apiStatus, setApiStatus] = useState<{ twilio: boolean; mailslurp: boolean; serper: boolean } | null>(null);

  // Stats for Dashboard
  const [stats, setStats] = useState({
    proxyNumber: "+15551234567",
    proxyDomain: "traceless-proxy.app",
    auditsRun: 12,
    riskTrend: "NORMAL"
  });

  useEffect(() => {
    checkApiStatus();
  }, []);

  // Auto-refresh emails
  useEffect(() => {
    let interval: any;
    if (proxyEmail?.id) {
      interval = setInterval(() => {
        fetchEmails(proxyEmail.id, true);
      }, 30000);
    }
    return () => clearInterval(interval);
  }, [proxyEmail?.id]);

  // Session Timer
  useEffect(() => {
    let interval: any;
    if (sessionExpiry) {
      interval = setInterval(() => {
        const now = Math.floor(Date.now() / 1000);
        const diff = sessionExpiry - now;
        if (diff <= 0) {
          clearInterval(interval);
          setProxyEmail(null);
          setSessionExpiry(null);
          setTimeLeft("EXPIRED");
          toast.error("Inbox session expired!");
          return;
        }
        const m = Math.floor(diff / 60);
        const s = diff % 60;
        setTimeLeft(`${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [sessionExpiry]);

  const checkApiStatus = async () => {
    try {
      const response = await fetch("/api/status");
      const data = await response.json();
      setApiStatus(data);
    } catch (error) {
      console.error("Failed to check API status");
    }
  };

  // --- Handlers ---

  const handleCall = async () => {
    if (!userPhone || !targetPhone) return toast.error("Both numbers are required");
    setIsCalling(true);
    try {
      const response = await fetch("/call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userNumber: userPhone, targetNumber: targetPhone }),
      });
      const data = await response.json();
      if (data.success) {
        toast.success("Call initiated! Your phone will ring first.");
      } else {
        if (data.error && data.error.includes("Unverified Number")) {
          toast.error("Unverified Number Detected", {
            description: "Twilio trial accounts require manual verification of target numbers.",
            action: {
              label: "Verify on Twilio",
              onClick: () => window.open("https://www.twilio.com/console/phone-numbers/verified", "_blank")
            },
            duration: 10000,
          });
        } else {
          toast.error(data.error || "Failed to initiate call");
        }
      }
    } catch (error) {
      toast.error("Network error");
    } finally {
      setIsCalling(false);
    }
  };

  const generateEmail = async () => {
    setIsGeneratingEmail(true);
    try {
      const response = await fetch("/api/generate-email", { method: "POST" });
      const data = await response.json();
      if (data.id) {
        setProxyEmail(data);
        // Set 30 minute expiry
        setSessionExpiry(Math.floor(Date.now() / 1000) + 30 * 60);
        toast.success("Temporary email generated!");
        fetchEmails(data.id);
      } else {
        toast.error(data.error || "Failed to generate email");
      }
    } catch (error) {
      toast.error("Network error");
    } finally {
      setIsGeneratingEmail(false);
    }
  };

  const fetchEmails = async (id: string, isSilent = false) => {
    if (!id) return;
    setIsFetchingEmails(true);
    try {
      const response = await fetch(`/api/get-emails/${id}`);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to fetch emails");
      }
      const data = await response.json();
      setEmails(data);
    } catch (error: any) {
      console.error("Failed to fetch emails:", error);
      if (!isSilent) {
        toast.error(error.message || "Failed to fetch emails. Please try again.");
      }
    } finally {
      setIsFetchingEmails(false);
    }
  };

  const handleAudit = async () => {
    if (!auditQuery) return toast.error("Please enter a search query");
    
    setIsScanning(true);
    setIsSearching(true);
    // Reset previous results
    setSearchData(null);
    setScanResults([]);

    try {
      const response = await fetch("/api/audit-footprint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: auditQuery, type: auditType }),
      });
      
      if (!response.ok) {
        throw new Error("Audit failed");
      }
      
      const data = await response.json();
      setSearchData(data);
      // scanResults now includes all tested platforms with status
      setScanResults(data.scanResults);
      
      toast.success("Audit verification complete!");
    } catch (error) {
      console.error(error);
      toast.error("Audit procedure interrupted. Check API connectivity.");
    } finally {
      setIsScanning(false);
      setIsSearching(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard!");
  };

  const handleOpenLink = (url: string) => {
    window.open(url, "_blank");
    toast.success("Opening verification link...");
  };

  const getRiskLevel = (score: number) => {
    if (score === 0) return { label: "Clean", color: "text-[#22C55E]", bg: "bg-[#22C55E]/10", icon: ShieldCheck, border: "border-[#22C55E]/20" };
    if (score <= 40) return { label: "Low", color: "text-[#00E5FF]", bg: "bg-[#00E5FF]/10", icon: Shield, border: "border-[#00E5FF]/20" };
    if (score <= 80) return { label: "Medium", color: "text-[#EAB308]", bg: "bg-[#EAB308]/10", icon: AlertTriangle, border: "border-[#EAB308]/20" };
    return { label: "High", color: "text-[#EF4444]", bg: "bg-[#EF4444]/10", icon: AlertTriangle, border: "border-[#EF4444]/20" };
  };

  return (
    <div className="min-h-screen technical-grid text-white selection:bg-[#00E5FF]/30">
      <Toaster position="top-right" theme="dark" />
      
      <AnimatePresence mode="wait">
        {view === "hero" ? (
          <motion.div
            key="hero"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Hero onStart={() => setView("dashboard")} />
          </motion.div>
        ) : (
          <motion.div 
            key="main"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col min-h-screen relative"
          >
            <Navbar currentView={view} onViewChange={setView} />
            
            <main className="max-w-7xl mx-auto px-6 flex-1 w-full relative z-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={view}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                >
                  {view === "dashboard" && (
                    <Dashboard 
                      onNavigate={setView} 
                      stats={stats}
                    />
                  )}
                  {view === "proxy" && (
                    <IdentityProxy 
                      userPhone={userPhone}
                      setUserPhone={setUserPhone}
                      targetPhone={targetPhone}
                      setTargetPhone={setTargetPhone}
                      isCalling={isCalling}
                      onCall={handleCall}
                      twilioActive={!!apiStatus?.twilio}
                      proxyEmail={proxyEmail}
                      emails={emails}
                      isGeneratingEmail={isGeneratingEmail}
                      isFetchingEmails={isFetchingEmails}
                      timeLeft={timeLeft}
                      onGenerateEmail={generateEmail}
                      onRefreshEmails={() => proxyEmail && fetchEmails(proxyEmail.id)}
                      onOpenLink={handleOpenLink}
                      onCopy={copyToClipboard}
                      mailslurpActive={!!apiStatus?.mailslurp}
                    />
                  )}
                  {view === "auditor" && (
                    <FootprintAuditor 
                      auditQuery={auditQuery}
                      setAuditQuery={setAuditQuery}
                      auditType={auditType}
                      setAuditType={setAuditType}
                      isScanning={isScanning}
                      isSearching={isSearching}
                      onAudit={handleAudit}
                      searchData={searchData}
                      scanResults={scanResults}
                      serperActive={!!apiStatus?.serper}
                      getRiskLevel={getRiskLevel}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </main>

            <footer className="mt-auto bg-black/60 backdrop-blur-xl border-t border-white/5 py-6 px-8">
              <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-8">
                  <div className="flex items-center gap-2 text-[10px] font-mono text-[#9CA3AF] uppercase tracking-widest">
                    <div className="w-2 h-2 rounded-full bg-[#22C55E] shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
                    System Online
                  </div>
                  <div className="hidden md:flex items-center gap-2 text-[10px] font-mono text-[#9CA3AF] uppercase tracking-widest">
                    <Lock size={12} className="text-[#00E5FF]" />
                    AES-256 Encryption Active
                  </div>
                </div>
                <div className="flex items-center gap-6 text-[10px] font-mono text-[#9CA3AF] uppercase tracking-widest">
                  <span>© 2026 TRACELESS PROTOCOL</span>
                  <span className="text-[#00E5FF]">SECURE_DASHBOARD_v1.5</span>
                </div>
              </div>
            </footer>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

