import React from "react";
import { LayoutDashboard, Lock, Fingerprint, LogOut, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { motion } from "motion/react";

interface NavbarProps {
  currentView: string;
  onViewChange: (view: string) => void;
  userEmail?: string;
}

export function Navbar({ currentView, onViewChange, userEmail = "admin@traceless.io" }: NavbarProps) {
  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "proxy", label: "Identity Proxy", icon: Lock },
    { id: "auditor", label: "Footprint Auditor", icon: Fingerprint },
  ];

  if (currentView === "hero") return null;

  return (
    <header className="border-b border-white/5 bg-black/60 backdrop-blur-xl sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => onViewChange("dashboard")}>
          {/* Logo Replacement - Left Aligned with correct height */}
          <img 
            src="/static/logo.png" 
            alt="Traceless Logo" 
            className="h-8 md:h-10 w-auto object-contain" 
          />
        </div>

        <nav className="hidden md:flex items-center gap-2 p-1 bg-white/5 rounded-2xl border border-white/10">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-300 relative group font-sans",
                currentView === item.id 
                  ? "text-[#00E5FF]" 
                  : "text-[#9CA3AF] hover:text-white"
              )}
            >
              <item.icon size={13} />
              {item.label}
              {currentView === item.id && (
                <motion.div 
                  layoutId="nav-active"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#00E5FF] shadow-[0_0_15px_#00E5FF] mx-4 rounded-full"
                />
              )}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <div className="hidden lg:flex flex-col items-end">
            <span className="text-[10px] font-mono text-[#9CA3AF] uppercase tracking-widest">Operator State</span>
            <span className="text-xs font-bold text-white truncate max-w-[150px]">{userEmail}</span>
          </div>
          <div className="w-10 h-10 rounded-full border border-white/10 bg-white/5 flex items-center justify-center text-[#9CA3AF]">
            <User size={20} />
          </div>
          <Button variant="ghost" size="icon" className="text-[#9CA3AF] hover:text-[#EF4444]">
            <LogOut size={20} />
          </Button>
        </div>
      </div>
    </header>
  );
}
