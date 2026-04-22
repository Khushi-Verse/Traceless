import React from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion } from "motion/react";

interface HeroProps {
  onStart: () => void;
}

export function Hero({ onStart }: HeroProps) {
  return (
    <div className="min-h-screen flex flex-col items-start justify-center relative overflow-hidden px-12 md:px-24">
      {/* Video Background with 0.6 Overlay for improved text readability */}
      <div className="absolute inset-0 w-full h-full z-0 pointer-events-none">
        <video 
          autoPlay 
          muted 
          loop 
          playsInline 
          className="w-full h-full object-cover"
        >
          <source src="/static/video.mp4" type="video/mp4" />
        </video>
        <div 
          className="absolute inset-0 z-[5]" 
          style={{ background: 'linear-gradient(180deg, rgba(2,6,23,0.9) 0%, rgba(2,6,23,0.7) 40%, rgba(0,0,0,0.5) 100%)' }}
        />
      </div>
      
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2 }}
        className="relative z-10 flex flex-col items-start text-left max-w-3xl"
      >
        {/* CRITICAL: Logo Implementation (Left Aligned) */}
        <motion.img 
          src="/static/logo.png" 
          alt="Traceless Logo" 
          className="h-10 w-auto object-contain mb-10"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
        />

        <div className="space-y-6">
          <motion.h1 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="text-6xl md:text-8xl font-extrabold tracking-tighter text-white uppercase leading-none font-display"
          >
            TRACE<span className="text-[#00E5FF]">LESS</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="text-[#9CA3AF] text-lg md:text-xl font-medium leading-relaxed max-w-xl font-sans"
          >
            Protect your digital perimeter with advanced identity shielding 
            and real-time footprint auditing protocols.
          </motion.p>
        </div>

        {/* CTA Button Fix: Placed BELOW subtext */}
        <motion.div
           initial={{ opacity: 0, y: 10 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 0.6, delay: 0.8 }}
           className="mt-10"
        >
          <Button 
            onClick={onStart}
            className="cyber-button-blue px-8 py-4 text-base rounded-xl"
          >
            Get Started →
          </Button>
        </motion.div>
      </motion.div>
    </div>
  );
}
