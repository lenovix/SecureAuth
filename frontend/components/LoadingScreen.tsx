"use client";

import { ShieldCheck } from "lucide-react";

interface LoadingScreenProps {
  message?: string;
}

export default function LoadingScreen({
  message = "Mengecek sesi...",
}: LoadingScreenProps) {
  return (
    <div className="min-h-screen w-full bg-background flex flex-col items-center justify-center p-4 select-none relative overflow-hidden transition-opacity duration-500 animate-in fade-in">
      {/* Background Ambient Glow Accent dengan Pulsasi Halus */}
      <div className="absolute w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none transition-all duration-1000 animate-pulse" />

      {/* Main Card Indicator */}
      <div className="relative z-10 flex flex-col items-center space-y-4 transition-transform duration-500 ease-out">
        {/* Animated Brand Badge */}
        <div className="relative flex items-center justify-center">
          {/* Subtle Outer Glowing Ring */}
          <div className="absolute -inset-2 rounded-2xl bg-primary/20 blur-md animate-pulse" />

          <div className="p-3.5 bg-card/80 backdrop-blur-md border border-border/60 rounded-2xl shadow-sm relative z-10 transition-all">
            <ShieldCheck size={32} className="text-primary animate-pulse" />
          </div>

          {/* Smooth Soft Spinner Ring */}
          <div className="absolute -inset-1.5 rounded-[22px] border-2 border-transparent border-t-primary/80 animate-spin transition-all duration-700 ease-in-out" />
        </div>

        {/* Text & Status dengan Efek Typing/Fade */}
        <div className="flex flex-col items-center gap-1.5 text-center">
          <span className="text-xs font-semibold tracking-wide text-foreground/80 animate-pulse">
            {message}
          </span>
          <p className="text-[10px] text-muted-foreground/70">
            SecureAuth Security Engine
          </p>
        </div>
      </div>
    </div>
  );
}
