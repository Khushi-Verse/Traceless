import React from "react";
import { 
  Phone, 
  Mail, 
  Copy, 
  RefreshCw, 
  ArrowRight, 
  Activity, 
  Zap, 
  ExternalLink,
  Plus,
  MessageSquare,
  ShieldCheck
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";

interface IdentityProxyProps {
  // Call State
  userPhone: string;
  setUserPhone: (val: string) => void;
  targetPhone: string;
  setTargetPhone: (val: string) => void;
  isCalling: boolean;
  onCall: () => void;
  twilioActive: boolean;

  // Email State
  proxyEmail: any;
  emails: any[];
  isGeneratingEmail: boolean;
  isFetchingEmails: boolean;
  timeLeft: string;
  onGenerateEmail: () => void;
  onRefreshEmails: () => void;
  onOpenLink: (url: string) => void;
  onCopy: (text: string) => void;
  mailslurpActive: boolean;
}

export function IdentityProxy(props: IdentityProxyProps) {
  return (
    <div className="space-y-12 py-8">
      <header className="flex items-center justify-between">
        <div className="space-y-4">
          <Badge variant="outline" className="bg-[#00E5FF]/10 border-[#00E5FF]/20 text-[#00E5FF] font-mono text-[10px] uppercase tracking-widest px-3 py-1">
            <Phone size={12} className="mr-2" /> Identity Proxy
          </Badge>
          <div className="space-y-1">
            <h2 className="text-4xl font-black text-white tracking-tight">Active Protection</h2>
            <p className="text-[#9CA3AF]">Speak to the world without leaking your real number or inbox.</p>
          </div>
        </div>
        <Button 
          variant="outline" 
          onClick={props.onRefreshEmails}
          className="border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold uppercase tracking-widest text-[#9CA3AF] hover:text-white"
        >
          <RefreshCw size={14} className={cn("mr-2", props.isFetchingEmails && "animate-spin")} />
          Refresh
        </Button>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Main Control Panel */}
        <div className="xl:col-span-2 space-y-8">
          {/* Call Masking Section - BLUE THEME */}
          <Card className="glass-panel border-white/5 p-10 space-y-10 relative overflow-hidden group">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-[#00E5FF]/10 rounded-xl text-[#00E5FF] glow-blue">
                <Phone size={24} />
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-white">Call Masking</h3>
                <p className="text-sm text-[#9CA3AF]">Mask your real number. Make calls or send SMS anonymously.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-6">
                <div className="space-y-3 font-mono">
                  <label className="text-[10px] font-black text-[#9CA3AF] uppercase tracking-widest">Recipient Phone</label>
                  <Input 
                    placeholder="+91 98••• •••••"
                    value={props.targetPhone}
                    onChange={(e) => props.setTargetPhone(e.target.value)}
                    className="h-12 bg-white/5 border-white/10 focus:border-[#00E5FF] font-mono text-lg text-white"
                  />
                </div>
                <div className="space-y-3 font-mono text-xs">
                  <label className="text-[10px] font-black text-[#9CA3AF] uppercase tracking-widest">SMS Message (Optional)</label>
                  <Textarea 
                    placeholder="If you put text here, we'll send an SMS instead of a call."
                    className="bg-white/5 border-white/10 focus:border-[#00E5FF] resize-none h-24 text-white"
                  />
                </div>
                <div className="flex gap-4">
                  <Button 
                    onClick={props.onCall}
                    disabled={props.isCalling || !props.twilioActive}
                    className="flex-1 h-12 cyber-button-blue rounded-xl"
                  >
                    <Phone size={14} className="mr-2" /> {props.isCalling ? "Calling..." : "Place Call"}
                  </Button>
                </div>
              </div>

              <div className="flex flex-col justify-center gap-6 p-8 bg-[#00E5FF]/5 rounded-3xl border border-[#00E5FF]/10">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono font-black text-[#9CA3AF] uppercase tracking-widest">Your Proxy Number</span>
                  <div className="flex items-center justify-between gap-4">
                    <h4 className="text-3xl font-black font-mono text-[#00E5FF] tracking-tight truncate">+15551234567</h4>
                    <Button 
                      size="icon" 
                      variant="outline" 
                      onClick={() => props.onCopy("+15551234567")}
                      className="border-white/10 bg-white/5 hover:bg-white/10 h-10 w-10 text-[#00E5FF]"
                    >
                      <Copy size={16} />
                    </Button>
                  </div>
                </div>
                <div className="text-xs text-[#9CA3AF] flex items-center gap-2">
                   <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_5px_#22C55E]" />
                   Live Proxy • via +15551234567
                </div>
              </div>
            </div>
          </Card>

          {/* Email Proxy Section - PURPLE THEME */}
          <Card className="glass-panel border-white/5 p-10 space-y-10 relative overflow-hidden group">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-[#A855F7]/10 rounded-xl text-[#A855F7] glow-purple">
                <Mail size={24} />
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-white">Email Proxy</h3>
                <p className="text-sm text-[#9CA3AF]">Create disposable email inboxes and keep your real inbox private.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-8">
                 <div className="space-y-4">
                    <label className="text-xs font-black text-white">Create new inbox</label>
                    <div className="flex gap-2">
                       <Input placeholder="label (optional)" className="h-12 bg-white/5 border-white/10 font-mono text-white focus:border-[#A855F7]" />
                       <Button 
                          onClick={props.onGenerateEmail}
                          disabled={props.isGeneratingEmail || !props.mailslurpActive}
                          className="h-12 px-6 cyber-button-purple rounded-xl"
                       >
                          <Plus size={16} className="mr-2" /> Create
                       </Button>
                    </div>
                 </div>

                 <div className="space-y-1">
                    <span className="text-[10px] font-mono font-black text-[#9CA3AF] uppercase tracking-widest">Your Email Domain</span>
                    <div className="flex items-center gap-4">
                       <h4 className="text-2xl font-black font-mono text-[#A855F7] tracking-tight">@traceless-proxy.app</h4>
                       <Button 
                          size="icon" 
                          variant="outline" 
                          className="border-white/10 bg-white/5 hover:bg-white/10 h-10 w-10 text-[#A855F7]"
                       >
                          <Copy size={16} />
                       </Button>
                    </div>
                 </div>
              </div>

              <div className="space-y-4">
                <span className="text-xs font-black text-white">Your inboxes</span>
                <div className="h-44 bg-[#0B0F17]/60 border border-white/5 rounded-2xl flex flex-col items-center justify-center text-center p-6 space-y-4">
                  {props.proxyEmail ? (
                    <div className="w-full space-y-3">
                      <div className="px-4 py-3 bg-[#A855F7]/5 rounded-xl border border-[#A855F7]/20 flex items-center justify-between">
                         <span className="text-xs font-mono text-[#A855F7]">{props.proxyEmail.emailAddress}</span>
                         <Badge className="bg-[#A855F7]/10 text-[#A855F7] border-[#A855F7]/20 text-[9px] uppercase tracking-tighter shadow-[0_0_5px_#A855F7]">Active</Badge>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-[#9CA3AF] font-mono px-1">
                         <span>Stream Open</span>
                         <span className="text-orange-400 font-bold">{props.timeLeft}</span>
                      </div>
                    </div>
                  ) : (
                    <>
                      <Mail size={32} className="text-[#1F2937]" />
                      <div className="space-y-1">
                        <p className="text-xs text-[#9CA3AF] font-bold">No inboxes yet.</p>
                        <p className="text-[10px] text-[#9CA3AF]/60">Create your first disposable inbox.</p>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Sidebar: Recent Events / Inbox Feed */}
        <div className="space-y-8">
           <Card className="glass-panel border-white/5 p-8 flex flex-col h-full min-h-[600px] overflow-hidden">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <MessageSquare size={18} className="text-[#00E5FF]" />
                  <h3 className="text-sm font-black uppercase tracking-widest text-white">Recent events</h3>
                </div>
              </div>

              <div className="space-y-4 flex-1 overflow-y-auto pr-2 custom-scrollbar">
                {props.isFetchingEmails ? (
                  [1,2,3,4].map(i => <Skeleton key={i} className="h-20 w-full rounded-2xl bg-white/5" />)
                ) : (props.emails.length > 0 || props.isCalling) ? (
                  <>
                    {props.isCalling && (
                      <div className="p-4 bg-[#00E5FF]/5 border border-[#00E5FF]/20 rounded-2xl flex items-center justify-between glow-blue">
                        <div className="space-y-1">
                          <h5 className="text-[13px] font-black font-mono text-white tracking-tight">{props.targetPhone}</h5>
                          <p className="text-[10px] text-[#00E5FF] font-bold uppercase tracking-widest">Active Call Shielding</p>
                        </div>
                        <Badge className="bg-[#00E5FF] text-[#0B0F17] animate-pulse">CALL</Badge>
                      </div>
                    )}
                    {props.emails.map((email, idx) => (
                      <div 
                        key={idx} 
                        onClick={() => email.extractedLinks?.[0] && props.onOpenLink(email.extractedLinks[0])}
                        className="p-4 bg-white/[0.02] border border-white/5 rounded-2xl hover:bg-[#A855F7]/5 hover:border-[#A855F7]/20 transition-all cursor-pointer group"
                      >
                         <div className="flex items-start justify-between mb-2">
                           <h5 className="text-[13px] font-black font-mono text-white tracking-tight truncate max-w-[150px]">
                             {email.subject || "Verification Email"}
                           </h5>
                           <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest border-[#A855F7]/20 text-[#A855F7] bg-[#A855F7]/5">EMAIL</Badge>
                         </div>
                         <div className="flex items-center justify-between">
                           <span className="text-[10px] text-[#9CA3AF] truncate max-w-[160px]">{email.from}</span>
                           <span className="text-[10px] text-[#9CA3AF] font-mono">{new Date(email.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                         </div>
                         {email.extractedOtp && (
                           <div className="mt-3 flex items-center justify-between px-3 py-1.5 bg-[#A855F7]/20 border border-[#A855F7]/30 rounded-lg">
                              <span className="text-[10px] font-black text-[#A855F7] uppercase tracking-widest">OTP</span>
                              <span className="text-base font-black text-white font-mono tracking-widest">{email.extractedOtp}</span>
                           </div>
                         )}
                      </div>
                    ))}
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center p-6 space-y-6">
                    <div className="w-16 h-16 bg-white/[0.02] border border-white/5 rounded-full flex items-center justify-center text-[#1F2937]">
                      <Activity size={32} />
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm font-black text-[#9CA3AF] uppercase tracking-widest">No traffic</p>
                      <p className="text-xs text-[#9CA3AF]/60 italic">Waiting for secure communication events...</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-8 pt-6 border-t border-white/5">
                <Button className="w-full bg-white/5 hover:bg-white/10 text-white border-white/10 text-[10px] font-black uppercase tracking-widest h-12 rounded-xl">
                  View protocol logs <ArrowRight size={14} className="ml-2" />
                </Button>
              </div>
           </Card>
        </div>
      </div>
    </div>
  );
}
