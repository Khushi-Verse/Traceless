import React from "react";
import { 
  Activity, 
  Phone, 
  Mail, 
  Fingerprint, 
  ChevronRight, 
  ShieldAlert,
  ArrowUpRight
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

interface DashboardProps {
  onNavigate: (view: string) => void;
  stats: {
    proxyNumber: string;
    proxyDomain: string;
    auditsRun: number;
    riskTrend: string;
  };
}

export function Dashboard({ onNavigate, stats }: DashboardProps) {
  return (
    <div className="space-y-12 py-8">
      <header className="space-y-4">
        <Badge variant="outline" className="bg-white/5 border-white/10 text-[#00E5FF] font-mono text-[10px] uppercase tracking-widest px-3 py-1">
          <Activity size={12} className="mr-2" /> Identrol Center
        </Badge>
        <div className="space-y-1">
          <h2 className="text-5xl font-extrabold text-white tracking-tight font-display">
            Welcome, <span className="text-[#00E5FF]">Admin.</span>
          </h2>
          <p className="text-[#9CA3AF] text-lg font-medium font-sans">Your digital perimeter, at a glance.</p>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          label="Proxy Number" 
          value={stats.proxyNumber} 
          subValue="4 routed events" 
          icon={Phone} 
          color="blue" 
        />
        <StatCard 
          label="Proxy Domain" 
          value={stats.proxyDomain} 
          subValue="0 disposable inboxes" 
          icon={Mail} 
          color="purple" 
        />
        <StatCard 
          label="Audits Run" 
          value={stats.auditsRun.toString()} 
          subValue={`${stats.riskTrend} - monitor`} 
          icon={Fingerprint} 
          color="blue" 
        />
      </div>

      {/* Main Features */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <FeatureCard 
          title="Identity Proxy"
          description="Make calls, send SMS, and spin up disposable inboxes — all anonymized behind proxies."
          icon={Phone}
          onClick={() => onNavigate("proxy")}
          btnText="Go to Proxy"
          color="blue"
          graphic={<PhoneGraphic />}
        />
        <FeatureCard 
          title="Footprint Auditor"
          description="Scan 15 platforms, run Google heuristics, and score your exposure risk."
          icon={Fingerprint}
          onClick={() => onNavigate("auditor")}
          btnText="Start Audit"
          color="purple"
          graphic={<RadarGraphic />}
        />
      </div>
    </div>
  );
}

function StatCard({ label, value, subValue, icon: Icon, color }: any) {
  const colors = {
    blue: "text-[#00E5FF] bg-[#00E5FF]/10 border-[#00E5FF]/20",
    purple: "text-[#A855F7] bg-[#A855F7]/10 border-[#A855F7]/20",
  };

  return (
    <Card className="glass-panel p-8 space-y-8 border-white/5 group hover:border-white/10 transition-all duration-500">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-black text-[#9CA3AF] uppercase tracking-[0.2em]">{label}</span>
        <div className={cn("p-2 rounded-lg", colors[color as keyof typeof colors])}>
          <Icon size={18} />
        </div>
      </div>
      <div className="space-y-1">
        <div className={cn("text-2xl font-black font-mono tracking-tight", colors[color as keyof typeof colors].split(' ')[0])}>
          {value}
        </div>
        <div className="text-[11px] text-[#9CA3AF] font-medium">{subValue}</div>
      </div>
    </Card>
  );
}

function FeatureCard({ title, description, icon: Icon, onClick, btnText, color, graphic }: any) {
  const glowClass = color === "blue" ? "hover:shadow-[0_0_20px_rgba(0,229,255,0.3)]" : "hover:shadow-[0_0_20px_rgba(168,85,247,0.3)]";
  const iconBg = color === "blue" ? "bg-[#00E5FF]/10 border-[#00E5FF]/20 text-[#00E5FF]" : "bg-[#A855F7]/10 border-[#A855F7]/20 text-[#A855F7]";
  const iconHover = color === "blue" ? "group-hover:bg-[#00E5FF] group-hover:text-[#0B0F17]" : "group-hover:bg-[#A855F7] group-hover:text-white";

  return (
    <Card 
      onClick={onClick}
      className={cn(
        "glass-panel p-10 flex flex-col justify-between min-h-[380px] cursor-pointer group relative overflow-hidden transition-all duration-700",
        "border-white/5 hover:border-white/20",
        glowClass
      )}
    >
      <div className="absolute top-8 right-8 text-[#1F2937] group-hover:text-white transition-colors">
        <ArrowUpRight size={24} />
      </div>

      <div className="flex flex-col gap-6 relative z-10 w-2/3">
        <div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center shadow-2xl transition-all duration-500", iconBg, iconHover)}>
          <Icon size={32} />
        </div>
        <div className="space-y-3">
          <h3 className="text-3xl font-black text-white">{title}</h3>
          <p className="text-[#9CA3AF] font-medium leading-relaxed">
            {description}
          </p>
        </div>
        <button 
          onClick={(e) => { e.stopPropagation(); onClick(); }}
          className="flex items-center gap-3 text-xs font-black uppercase tracking-[0.2em] text-white/50 group-hover:text-white transition-all duration-300 group-hover:translate-x-2"
        >
          {btnText} <ChevronRight size={16} />
        </button>
      </div>

      <div className="absolute right-0 bottom-0 top-0 w-2/5 flex items-center justify-center overflow-hidden pointer-events-none opacity-40 group-hover:opacity-100 transition-opacity duration-700">
        {graphic}
      </div>
    </Card>
  );
}

function PhoneGraphic() {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <div className="absolute inset-0 bg-radial-gradient from-[#00E5FF]/20 to-transparent" />
      <motion.div 
        animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.6, 0.3] }} 
        transition={{ duration: 4, repeat: Infinity }}
        className="w-48 h-48 border border-white/5 rounded-full flex items-center justify-center"
      >
         <div className="w-32 h-32 border border-white/10 rounded-full flex items-center justify-center">
            <div className="w-16 h-16 border border-white/20 rounded-full" />
         </div>
      </motion.div>
      <Phone size={120} className="text-[#00E5FF]/10 absolute rotate-12" />
    </div>
  );
}

function RadarGraphic() {
  return (
    <div className="relative w-48 h-48 flex items-center justify-center border border-white/5 rounded-full">
      <div className="absolute inset-0 bg-radial-gradient from-[#A855F7]/10 to-transparent rounded-full" />
      <div className="absolute inset-x-0 top-1/2 h-px bg-white/5" />
      <div className="absolute inset-y-0 left-1/2 w-px bg-white/5" />
      <div className="w-32 h-32 border border-white/10 rounded-full" />
      <div className="w-16 h-16 border border-white/20 rounded-full" />
      <motion.div 
        animate={{ rotate: 360 }}
        transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
        className="absolute inset-0"
      >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-1/2 bg-gradient-to-t from-transparent to-[#A855F7]/50 origin-bottom" />
      </motion.div>
      <div className="absolute top-1/4 left-1/3 w-1.5 h-1.5 bg-[#A855F7] rounded-full blur-[1px]" />
      <div className="absolute bottom-1/4 right-1/4 w-1 h-1 bg-white/40 rounded-full blur-[1px]" />
    </div>
  );
}
