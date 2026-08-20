"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Key,
  QrCode,
  Lock,
  ArrowRight,
  LayoutDashboard,
  LogIn,
  Code2,
  CheckCircle2,
} from "lucide-react";
import LoadingScreen from "@/components/LoadingScreen";

export default function HomePage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (token) {
      setIsLoggedIn(true);
    }
    setTimeout(() => {
      setIsChecking(false);
    }, 150);
  }, []);

  if (isChecking) {
    return <LoadingScreen message="Mengecek sesi login..." />;
  }

  return (
    <div className="h-screen w-full bg-background text-foreground flex flex-col overflow-hidden selection:bg-primary/20">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-32 bg-primary/10 blur-[120px] pointer-events-none rounded-full" />
      {/* Header */}
      <header className="border-b border-border/60 bg-background/80 backdrop-blur-md px-6 py-3.5 shrink-0 z-10">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2.5 hover:opacity-90 transition-opacity w-fit group"
          >
            <div className="p-2 bg-primary text-primary-foreground rounded-xl shadow-sm shadow-primary/20 group-hover:scale-105 transition-transform">
              <ShieldCheck size={20} />
            </div>
            <span className="font-bold text-lg tracking-tight">SecureAuth</span>
          </Link>

          <div>
            {isLoggedIn ? (
              <Link
                href="/dashboard"
                className="px-4 py-2 bg-primary text-primary-foreground text-xs font-semibold rounded-lg hover:bg-primary/90 transition-all flex items-center gap-2 shadow-sm shadow-primary/20"
              >
                <LayoutDashboard size={14} /> My Dashboard
              </Link>
            ) : (
              <div className="flex items-center gap-2.5">
                <Link
                  href="/login"
                  className="px-3.5 py-1.5 bg-secondary text-secondary-foreground text-xs font-semibold rounded-lg hover:bg-secondary/80 transition-all flex items-center gap-1.5 border border-border/50"
                >
                  <LogIn size={14} /> Sign In
                </Link>
                <Link
                  href="/register"
                  className="px-3.5 py-1.5 bg-primary text-primary-foreground text-xs font-semibold rounded-lg hover:bg-primary/90 transition-all shadow-sm shadow-primary/20"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-2 flex flex-col justify-evenly gap-3 min-h-0 z-10">
        {/* Hero Section */}
        <div className="text-center max-w-2xl mx-auto space-y-2.5 shrink-0">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-semibold border border-primary/20">
            <Code2 size={13} /> MFA & TOTP Security Portfolio
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">
            Next-Gen Authentication with{" "}
            <span className="bg-linear-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Multi-Factor Auth
            </span>
          </h1>

          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-lg mx-auto">
            Advanced account security powered by TOTP (Google Authenticator &
            Authy), featuring encrypted fallback recovery codes and stateless
            token verification.
          </p>

          <div className="pt-1">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground font-semibold text-xs sm:text-sm rounded-xl hover:bg-primary/90 transition-all shadow-md shadow-primary/25 hover:gap-3"
            >
              Try Interactive Demo <ArrowRight size={16} />
            </Link>
          </div>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 shrink-0">
          <div className="p-4 bg-card/60 backdrop-blur-sm border border-border/70 rounded-xl space-y-2 shadow-xs hover:border-primary/40 transition-colors group">
            <div className="p-2 bg-primary/10 text-primary rounded-lg w-fit group-hover:scale-105 transition-transform">
              <QrCode size={18} />
            </div>
            <h3 className="text-sm font-bold tracking-tight">
              Standard TOTP Integration
            </h3>
            <p className="text-xs text-muted-foreground leading-snug">
              Supports Google Authenticator, Authy, and 1Password via automated
              QR Code setup.
            </p>
          </div>

          <div className="p-4 bg-card/60 backdrop-blur-sm border border-border/70 rounded-xl space-y-2 shadow-xs hover:border-primary/40 transition-colors group">
            <div className="p-2 bg-primary/10 text-primary rounded-lg w-fit group-hover:scale-105 transition-transform">
              <Lock size={18} />
            </div>
            <h3 className="text-sm font-bold tracking-tight">
              Two-Step Verification
            </h3>
            <p className="text-xs text-muted-foreground leading-snug">
              Decouples primary credential login from MFA token verification
              using Temporary JWTs.
            </p>
          </div>

          <div className="p-4 bg-card/60 backdrop-blur-sm border border-border/70 rounded-xl space-y-2 shadow-xs hover:border-primary/40 transition-colors group">
            <div className="p-2 bg-primary/10 text-primary rounded-lg w-fit group-hover:scale-105 transition-transform">
              <Key size={18} />
            </div>
            <h3 className="text-sm font-bold tracking-tight">
              Backup Recovery Codes
            </h3>
            <p className="text-xs text-muted-foreground leading-snug">
              Single-use fallback recovery codes to regain access if
              authenticator device is lost.
            </p>
          </div>
        </div>

        {/* Security Architecture Tech Specs */}
        <div className="bg-card/40 border border-border/60 rounded-xl p-3.5 shrink-0">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-1 mb-2">
            <h2 className="text-xs font-bold tracking-tight">
              Security Architecture Specs
            </h2>
            <span className="text-[10px] text-muted-foreground">
              Core security stack implemented in this portfolio
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-medium">
            <div className="flex items-center gap-2 p-2 bg-muted/50 rounded-lg border border-border/30">
              <CheckCircle2 size={14} className="text-emerald-500 shrink-0" />
              <span className="truncate text-[11px]">
                AES-256 Secret Encryption
              </span>
            </div>
            <div className="flex items-center gap-2 p-2 bg-muted/50 rounded-lg border border-border/30">
              <CheckCircle2 size={14} className="text-emerald-500 shrink-0" />
              <span className="truncate text-[11px]">
                Bcrypt Password Hashing
              </span>
            </div>
            <div className="flex items-center gap-2 p-2 bg-muted/50 rounded-lg border border-border/30">
              <CheckCircle2 size={14} className="text-emerald-500 shrink-0" />
              <span className="truncate text-[11px]">
                Stateless JWT Session
              </span>
            </div>
            <div className="flex items-center gap-2 p-2 bg-muted/50 rounded-lg border border-border/30">
              <CheckCircle2 size={14} className="text-emerald-500 shrink-0" />
              <span className="truncate text-[11px]">
                Tailwind v4 & Next.js 16
              </span>
            </div>
          </div>
        </div>
      </main>

      {/* Compact Footer */}
      <footer className="border-t border-border/50 bg-card/20 px-6 py-2.5 shrink-0 z-10 text-[11px] text-muted-foreground">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>
            © {new Date().getFullYear()} SecureAuth. Web Security Portfolio
            Project.
          </p>
          <div className="flex items-center gap-4 text-[11px]">
            <span>End-to-End Encrypted Auth</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
