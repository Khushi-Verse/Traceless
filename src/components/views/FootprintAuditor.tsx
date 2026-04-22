import React from "react";
import { 
  Fingerprint, 
  Search, 
  Eye, 
  RefreshCw, 
  Globe, 
  ExternalLink, 
  Zap, 
  AlertTriangle, 
  Terminal, 
  ShieldCheck, 
  Info,
  Lock,
  Activity
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";

interface FootprintAuditorProps {
  auditQuery: string;
  setAuditQuery: (val: string) => void;
  auditType: "username" | "email" | "phone";
  setAuditType: (val: "username" | "email" | "phone") => void;
  isScanning: boolean;
  isSearching: boolean;
  onAudit: () => void;
  searchData: any;
  scanResults: any[];
  serperActive: boolean;
  getRiskLevel: (score: number) => any;
}

export function FootprintAuditor(props: FootprintAuditorProps) {
  return (
    <div className="space-y-12 py-8">
      <header className="space-y-4">
        <Badge variant="outline" className="bg-[#A855F7]/10 border-[#A855F7]/20 text-[#A855F7] font-mono text-[10px] uppercase tracking-widest px-3 py-1">
          <Fingerprint size={12} className="mr-2" /> Footprint Auditor
        </Badge>
        <div className="space-y-1">
          <h2 className="text-4xl font-black text-white tracking-tight">Digital Diagnostic</h2>
          <p className="text-[#9CA3AF]">Sherlock-style username scan + Google Dork heuristics. Find where you're leaking.</p>
        </div>
      </header>

      {/* Audit Input Panel */}
      <Card className="glass-panel border-white/5 p-12 bg-[#0B0F17]/40">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
           <div className="space-y-3 font-mono">
              <label className="text-[10px] font-black text-[#9CA3AF] uppercase tracking-widest">Username</label>
              <Input 
                 placeholder="alexrider"
                 value={props.auditType === "username" ? props.auditQuery : ""}
                 onChange={(e) => { props.setAuditType("username"); props.setAuditQuery(e.target.value); }}
                 className="h-12 bg-white/5 border-white/10 focus:border-[#00E5FF] font-mono text-sm text-white"
              />
           </div>
           <div className="space-y-3 font-mono text-xs opacity-50 cursor-not-allowed">
              <label className="text-[10px] font-black text-[#9CA3AF] uppercase tracking-widest">Full Name</label>
              <Input 
                 placeholder="Alex Rider"
                 disabled
                 className="h-12 bg-white/5 border-white/10 font-mono text-sm cursor-not-allowed"
              />
           </div>
           <div className="space-y-3 font-mono">
              <label className="text-[10px] font-black text-[#9CA3AF] uppercase tracking-widest">Email (Optional)</label>
              <Input 
                 placeholder="alex@example.com"
                 value={props.auditType === "email" ? props.auditQuery : ""}
                 onChange={(e) => { props.setAuditType("email"); props.setAuditQuery(e.target.value); }}
                 className="h-12 bg-white/5 border-white/10 focus:border-[#A855F7] font-mono text-sm text-white"
              />
           </div>
           <div className="space-y-3 font-mono">
              <label className="text-[10px] font-black text-[#9CA3AF] uppercase tracking-widest">Phone (Optional)</label>
              <Input 
                 placeholder="+91 98•••••••"
                 value={props.auditType === "phone" ? props.auditQuery : ""}
                 onChange={(e) => { props.setAuditType("phone"); props.setAuditQuery(e.target.value); }}
                 className="h-12 bg-white/5 border-white/10 focus:border-[#A855F7] font-mono text-sm text-white"
              />
           </div>
        </div>

        <div className="mt-10 flex flex-col md:flex-row items-center justify-between gap-6">
           <div className="flex items-center gap-6 text-[10px] font-black uppercase tracking-widest text-[#9CA3AF]">
              <span className="flex items-center gap-2"><div className="w-1 h-1 rounded-full bg-[#00E5FF]" /> Platform scan</span>
              <span className="flex items-center gap-2"><div className="w-1 h-1 rounded-full bg-[#A855F7]" /> Dork heuristics</span>
              <span className="flex items-center gap-2"><div className="w-1 h-1 rounded-full bg-[#A855F7]" /> Risk computation</span>
           </div>
           <Button 
              onClick={props.onAudit}
              disabled={props.isScanning || props.isSearching || !props.serperActive}
              className="h-14 px-10 cyber-button-purple rounded-xl group"
           >
              {props.isScanning || props.isSearching ? <RefreshCw className="animate-spin mr-2" /> : <Search size={18} className="mr-2" />}
              Start Security Audit
           </Button>
        </div>
      </Card>

      {/* Results Section */}
      <div className="max-w-4xl mx-auto space-y-12 pb-20">
        <AnimatePresence>
          {props.searchData && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-16"
            >
              {/* Section 1: Platform Scan */}
              {props.auditType === "username" && (props.scanResults.length > 0 || props.isScanning) && (
                <div className="space-y-8">
                  <SectionHeader title="01" label="Network Nodes" />
                  <Card className="glass-panel border-white/5 overflow-hidden rounded-[2.5rem]">
                    <div className="bg-white/5 px-10 py-6 border-b border-white/5 flex items-center justify-between">
                      <h3 className="text-sm font-black uppercase tracking-widest flex items-center gap-4 text-white">
                        <Globe size={22} className="text-[#00E5FF]" />
                        Identity Verification results
                      </h3>
                    </div>
                    <div className="p-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                      {props.isScanning ? (
                        [1, 2, 3].map(i => <Skeleton key={i} className="h-32 w-full rounded-3xl bg-white/5 border border-white/5" />)
                      ) : (
                        props.scanResults.map((res: any, idx: number) => (
                          <PlatformCard key={idx} res={res} idx={idx} />
                        ))
                      )}
                    </div>
                  </Card>
                </div>
              )}

              {/* Section 2: Mentions */}
              {(props.searchData?.mentions?.length > 0 || props.isSearching) && (
                <div className="space-y-8">
                  <SectionHeader title="02" label="Public Registry" />
                  <Card className="glass-panel border-white/5 overflow-hidden rounded-[2.5rem]">
                    <div className="bg-white/5 px-10 py-6 border-b border-white/5 flex items-center justify-between">
                      <h3 className="text-sm font-black uppercase tracking-widest flex items-center gap-4 text-white">
                        <Activity size={22} className="text-[#A855F7]" />
                        Indexed Intel & Web Mentions
                      </h3>
                    </div>
                    <div className="p-0 divide-y divide-white/5">
                      {props.isSearching ? (
                        <div className="p-10 space-y-6">
                           <Skeleton className="h-40 w-full rounded-2xl bg-white/5" />
                        </div>
                      ) : (
                        props.searchData.mentions.map((item: any, i: number) => (
                          <MentionItem key={i} item={item} auditQuery={props.auditQuery} />
                        ))
                      )}
                    </div>
                  </Card>
                </div>
              )}

              {/* Section 3: Exposure Sources */}
              {((props.searchData?.exposure?.length > 0) || (props.searchData?.pdfs?.length > 0) || props.isSearching) && (
                 <div className="space-y-12">
                     <SectionHeader title="03" label="Anomalies & Exposure" />
                     {props.searchData?.exposure?.map((exp: any, i: number) => (
                        <ExposureCard key={i} exp={exp} />
                     ))}
                     {props.searchData?.pdfs?.length > 0 && (
                        <Card className="glass-panel border-white/5 overflow-hidden rounded-[2.5rem]">
                           <div className="bg-white/5 px-10 py-6 border-b border-white/5 flex items-center justify-between">
                             <h3 className="text-sm font-black uppercase tracking-widest flex items-center gap-4 text-white">
                               <Terminal size={22} className="text-[#9CA3AF]" />
                               Leaked Documents (PDF)
                             </h3>
                             <Badge variant="outline" className="font-mono text-[9px] border-white/10 uppercase text-[#EF4444]">High Risk</Badge>
                           </div>
                           <div className="p-0 divide-y divide-white/5">
                              {props.searchData.pdfs.map((item: any, i: number) => (
                                 <PdfItem key={i} item={item} />
                              ))}
                           </div>
                        </Card>
                     )}
                 </div>
              )}

              {/* Section 4: Risk Summary */}
              <div className="space-y-8">
                 <SectionHeader title="04" label="Diagnostic Summary" />
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <RiskMeter score={props.searchData.riskScore} getRiskLevel={props.getRiskLevel} />
                    <InsightsCard insights={props.searchData.insights || []} riskScore={props.searchData.riskScore} />
                 </div>
              </div>

               {/* Disclosure */}
               <Card className="bg-[#111827] border-white/5 rounded-[3rem] p-12 text-center space-y-10">
                  <div className="w-20 h-20 bg-white/5 rounded-3xl mx-auto flex items-center justify-center text-[#9CA3AF] border border-white/10 rotate-3">
                     <Info size={40} />
                  </div>
                  <div className="space-y-6 max-w-2xl mx-auto">
                     <h5 className="text-[11px] font-black text-[#9CA3AF] uppercase tracking-[0.5em] opacity-80">Security Protocol Constraints</h5>
                     <p className="text-sm text-[#9CA3AF] leading-relaxed font-medium">
                        Strict evidence-based OSINT methodology applied. Access to private accounts is strictly prohibited by platform protocol.
                     </p>
                  </div>
                  <div className="grid grid-cols-3 gap-8 text-[11px] uppercase font-black tracking-widest text-[#9CA3AF]/60">
                     <div className="space-y-3"><Globe size={24} className="mx-auto opacity-20" /> Public Surface</div>
                     <div className="space-y-3"><ShieldCheck size={24} className="mx-auto opacity-20" /> Verified Data</div>
                     <div className="space-y-3"><Lock size={24} className="mx-auto opacity-20" /> Masked Intel</div>
                  </div>
               </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function SectionHeader({ title, label }: any) {
  return (
    <div className="flex items-center gap-3 px-4">
      <div className="h-[1px] flex-1 bg-white/5" />
      <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[#9CA3AF] whitespace-nowrap">{title}: {label}</span>
      <div className="h-[1px] flex-1 bg-white/5" />
    </div>
  );
}

function PlatformCard({ res, idx }: any) {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: idx * 0.05 }}
      className="p-6 bg-white/[0.03] border border-white/5 rounded-3xl flex flex-col gap-4 hover:bg-white/[0.05] hover:border-[#00E5FF]/20 transition-all group hover:shadow-[0_0_15px_rgba(0,229,255,0.1)]"
    >
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-black text-[#9CA3AF] uppercase tracking-[0.15em] group-hover:text-white">{res.name}</span>
        <Badge 
          variant="outline" 
          className={cn(
            "text-[10px] font-mono font-bold tracking-tight px-3 py-0.5",
            res.status === "FOUND" ? "text-[#22C55E] border-[#22C55E]/30 bg-[#22C55E]/10" : 
            res.status === "UNKNOWN" ? "text-[#EAB308] border-[#EAB308]/30 bg-[#EAB308]/10" :
            "text-[#9CA3AF]/40 border-white/10 bg-white/5"
          )}
        >
          {res.status}
        </Badge>
      </div>
      <div className="pt-2 border-t border-white/5 flex items-center justify-between">
         {res.status === "FOUND" ? (
            <div className="flex flex-col">
               <span className="text-[9px] text-[#9CA3AF] uppercase font-black opacity-70">Visibility</span>
               <span className={cn("text-xs font-mono font-bold", res.privacy === "PUBLIC" ? "text-[#22C55E]" : "text-[#EAB308]")}>
                  {res.privacy || "UNKNOWN"}
               </span>
            </div>
         ) : null}
         <a href={res.url} target="_blank" rel="noreferrer" className="text-white hover:text-[#00E5FF] p-2.5 bg-white/5 border border-white/5 rounded-xl transition-all hover:glow-blue">
            <ExternalLink size={16} />
         </a>
      </div>
    </motion.div>
  );
}

function MentionItem({ item, auditQuery }: any) {
  return (
    <div className="p-8 hover:bg-[#A855F7]/5 transition-colors flex flex-col gap-4">
      <div className="flex items-start justify-between gap-6">
        <div className="space-y-1">
          <h4 className="text-base font-bold text-white leading-tight">{item.title}</h4>
          <div className="flex items-center gap-2 text-[10px] font-mono text-[#9CA3AF] truncate max-w-lg">
            <Globe size={12} /> {item.link}
          </div>
        </div>
        <a href={item.link} target="_blank" rel="noreferrer" className="p-3 bg-white/5 border border-white/5 rounded-xl transition-all hover:glow-purple">
          <ExternalLink size={16} />
        </a>
      </div>
      <div className="p-5 bg-black/20 border border-white/5 rounded-2xl font-mono text-xs text-[#9CA3AF] italic leading-relaxed">
        "{item.snippet.split(new RegExp(`(${auditQuery})`, 'i')).map((part: string, k: number) => 
          part.toLowerCase() === auditQuery.toLowerCase() ? 
          <mark key={k} className="bg-[#A855F7]/20 text-[#A855F7] px-1 py-0.5 rounded font-bold underline decoration-[#A855F7]/40">{part}</mark> : 
          part
        )}"
      </div>
    </div>
  );
}

function ExposureCard({ exp }: any) {
  return (
    <Card className="glass-panel border-[#EF4444]/20 overflow-hidden rounded-[2.5rem] p-10 flex flex-col gap-8 shadow-[0_0_20px_rgba(239,68,68,0.1)]">
       <div className="flex items-center justify-between">
          <div className="flex items-center gap-5">
             <div className="w-14 h-14 bg-[#EF4444]/10 border border-[#EF4444]/20 rounded-2xl flex items-center justify-center text-[#EF4444]">
                <ShieldAlert size={32} />
             </div>
             <div className="space-y-1">
                <h4 className="text-lg font-black text-white uppercase tracking-widest">{exp.type}</h4>
                <p className="text-sm font-mono text-[#EF4444] font-bold">{exp.data}</p>
             </div>
          </div>
          <Badge variant="destructive" className="animate-pulse bg-[#EF4444] text-white border-none">LEAK DETECTED</Badge>
       </div>
       <div className="p-8 bg-[#0B0F17]/60 rounded-3xl border border-white/5 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-[#EF4444]" />
          <p className="text-xs text-[#9CA3AF] leading-relaxed font-mono italic">
             {exp.snippet.split(new RegExp(`(${exp.data})`, 'i')).map((part: string, k: number) => 
               part.toLowerCase() === exp.data.toLowerCase() ? 
               <mark key={k} className="bg-[#EF4444]/40 text-white px-1 py-0.5 rounded font-bold underline decoration-[#EF4444]/50">{part}</mark> : 
               part
             )}
          </p>
       </div>
       <Button variant="ghost" className="w-fit text-[#9CA3AF] hover:text-white group">
          Go to source <ExternalLink size={14} className="ml-2 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
       </Button>
    </Card>
  );
}

function PdfItem({ item }: any) {
   return (
      <div className="p-8 hover:bg-[#EF4444]/5 flex items-center justify-between gap-8 group transition-colors">
         <div className="space-y-1 flex-1">
            <h5 className="text-sm font-bold text-white">" {item.title} "</h5>
            <p className="text-[10px] text-[#9CA3AF]/60 font-mono italic truncate max-w-md">{item.link}</p>
         </div>
         <Button size="icon" className="bg-[#EF4444]/10 border border-[#EF4444]/20 text-[#EF4444] group-hover:bg-[#EF4444] group-hover:text-white transition-all">
            <ExternalLink size={18} />
         </Button>
      </div>
   );
}

function RiskMeter({ score, getRiskLevel }: any) {
   const risk = getRiskLevel(score);
   return (
      <Card className="glass-panel border-white/10 p-10 flex flex-col items-center justify-center rounded-[3rem] shadow-[0_0_30px_rgba(0,229,255,0.1)]">
         <h3 className="text-[10px] font-mono text-[#9CA3AF] uppercase tracking-widest mb-8 font-black tracking-[0.2em]">Threat level index</h3>
         <div className="relative w-36 h-36 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
               <circle cx="72" cy="72" r="66" stroke="currentColor" strokeWidth="4" fill="transparent" className="text-white/5" />
               <motion.circle 
                  cx="72" cy="72" r="66" stroke="currentColor" strokeWidth="8" fill="transparent" 
                  strokeDasharray={414.7}
                  initial={{ strokeDashoffset: 414.7 }}
                  animate={{ strokeDashoffset: 414.7 - (414.7 * score) / 100 }}
                  className={score > 80 ? "text-[#EF4444]" : score > 40 ? "text-[#EAB308]" : "text-[#22C55E]"}
                  strokeLinecap="round"
               />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
               <span className="text-5xl font-black text-white">{score}</span>
               <span className={cn("text-[10px] font-black uppercase tracking-widest mt-1", score > 80 ? "text-[#EF4444]" : score > 40 ? "text-[#EAB308]" : "text-[#22C55E]")}>{risk.label}</span>
            </div>
         </div>
      </Card>
   );
}

function InsightsCard({ insights, riskScore }: any) {
   return (
      <Card className="md:col-span-2 glass-panel border-white/5 p-10 rounded-[3rem] flex flex-col justify-center">
         <div className="flex items-center gap-3 text-sm font-black text-white mb-8 uppercase tracking-widest">
            <ShieldCheck className="text-[#00E5FF] shadow-[0_0_10px_#00E5FF]" size={24} />
            Diagnostic intelligence
         </div>
         <div className="space-y-4">
            {insights.length > 0 ? (
               insights.map((insight: string, i: number) => (
                  <div key={i} className={cn(
                     "flex items-start gap-4 text-xs p-5 rounded-2xl border",
                     riskScore > 0 ? "text-[#00E5FF] bg-[#00E5FF]/5 border-[#00E5FF]/10" : "text-[#9CA3AF] bg-white/5 border-white/10"
                  )}>
                     <Terminal size={14} className="shrink-0 mt-0.5 opacity-40 font-black" />
                     {insight}
                  </div>
               ))
            ) : (
               <div className="text-center py-12 text-[#9CA3AF]/40 italic text-sm">No critical threats found in current scan.</div>
            )}
         </div>
      </Card>
   );
}

function ShieldAlert(props: any) {
   return (
      <svg {...props} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
         <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
         <path d="M12 8v4" />
         <path d="M12 16h.01" />
      </svg>
   );
}
