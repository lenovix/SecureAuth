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
  CheckCircle,
  Code2,
  Globe,
  Heart,
} from "lucide-react";

export default function HomePage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (token) {
      setIsLoggedIn(true);
    }
    setIsChecking(false);
  }, []);

  // Tampilkan loading hanya saat proses verifikasi token awal berjalan
  if (isChecking) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-xs text-muted-foreground">
        Mengecek sesi...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Navigation Bar */}
      <header className="border-b border-border p-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 hover:opacity-90 transition-opacity cursor-pointer w-fit"
          >
            <div className="p-2 bg-primary text-primary-foreground rounded-lg">
              <ShieldCheck size={20} />
            </div>
            <span className="font-bold text-lg tracking-tight">SecureAuth</span>
          </Link>

          {/* Dynamic Button berdasarkan Status Login */}
          <div>
            {isLoggedIn ? (
              <Link
                href="/dashboard"
                className="px-4 py-2 bg-primary text-primary-foreground text-xs font-semibold rounded-lg hover:opacity-90 transition-all flex items-center gap-1.5"
              >
                <LayoutDashboard size={14} /> Dashboard Saya
              </Link>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="px-3 py-2 bg-secondary text-secondary-foreground text-xs font-semibold rounded-lg hover:opacity-90 transition-all flex items-center gap-1"
                >
                  <LogIn size={14} /> Masuk
                </Link>
                <Link
                  href="/register"
                  className="px-3 py-2 bg-primary text-primary-foreground text-xs font-semibold rounded-lg hover:opacity-90 transition-all"
                >
                  Daftar
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 max-w-6xl mx-auto px-4 py-16 md:py-24 space-y-16">
        <div className="text-center max-w-3xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-secondary text-secondary-foreground rounded-full text-xs font-semibold border border-border">
            <Code2 size={14} className="text-primary" /> Proyek Portofolio MFA &
            TOTP
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight">
            Sistem Autentikasi Modern dengan{" "}
            <span className="text-primary">Multi-Factor Auth</span>
          </h1>

          <p className="text-lg text-muted-foreground leading-relaxed">
            Solusi pengamanan akun tingkat lanjut berbasis TOTP (Time-based
            One-Time Password) seperti Google Authenticator & Authy, dilengkapi
            pengelolaan Kode Cadangan terenkripsi.
          </p>

          <div className="pt-4">
            {isLoggedIn ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground font-semibold text-sm rounded-xl hover:opacity-90 transition-all"
              >
                Buka Dashboard Akun
              </Link>
            ) : (
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground font-semibold text-sm rounded-xl hover:opacity-90 transition-all"
              >
                Mulai Sekarang
              </Link>
            )}
          </div>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8">
          <div className="p-6 bg-card border border-border rounded-xl space-y-3 shadow-sm hover:border-primary/50 transition-colors">
            <div className="p-3 bg-secondary text-primary rounded-lg w-fit">
              <QrCode size={24} />
            </div>
            <h3 className="text-lg font-bold">Integritas TOTP Standard</h3>
            <p className="text-sm text-muted-foreground">
              Mendukung aplikasi standar industri seperti Google Authenticator,
              Authy, dan 1Password via QR Code otomatis.
            </p>
          </div>

          <div className="p-6 bg-card border border-border rounded-xl space-y-3 shadow-sm hover:border-primary/50 transition-colors">
            <div className="p-3 bg-secondary text-primary rounded-lg w-fit">
              <Lock size={24} />
            </div>
            <h3 className="text-lg font-bold">2-Step Verification</h3>
            <p className="text-sm text-muted-foreground">
              Memisahkan alur validasi kredensial utama (email/password) dengan
              verifikasi token sementara (Temporary JWT).
            </p>
          </div>

          <div className="p-6 bg-card border border-border rounded-xl space-y-3 shadow-sm hover:border-primary/50 transition-colors">
            <div className="p-3 bg-secondary text-primary rounded-lg w-fit">
              <Key size={24} />
            </div>
            <h3 className="text-lg font-bold">Pemulihan Kode Cadangan</h3>
            <p className="text-sm text-muted-foreground">
              Fitur penerbitan backup codes sekali pakai jika pengguna
              kehilangan akses ke perangkat authenticator utama.
            </p>
          </div>
        </div>

        {/* Tech Spec Checklist */}
        <div className="bg-card border border-border rounded-2xl p-8 space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl font-bold">
              Spesifikasi Arsitektur Keamanan
            </h2>
            <p className="text-xs text-muted-foreground">
              Komponen utama yang diimplementasikan dalam proyek portofolio ini.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-sm font-medium">
            <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
              <CheckCircle size={16} className="text-emerald-500 shrink-0" />
              <span>AES-256 Secret Encryption</span>
            </div>
            <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
              <CheckCircle size={16} className="text-emerald-500 shrink-0" />
              <span>Bcrypt Password Hashing</span>
            </div>
            <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
              <CheckCircle size={16} className="text-emerald-500 shrink-0" />
              <span>Stateless JWT Authentication</span>
            </div>
            <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
              <CheckCircle size={16} className="text-emerald-500 shrink-0" />
              <span>Tailwind v4 & Next.js 16</span>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card/40 mt-auto">
        <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
          {/* Main Footer Row */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            {/* Brand & Tagline */}
            <div className="flex flex-col items-center md:items-start gap-1 text-center md:text-left">
              <Link
                href="/"
                className="flex items-center gap-2 hover:opacity-90 transition-opacity cursor-pointer w-fit"
              >
                <div className="p-1.5 bg-primary text-primary-foreground rounded-lg">
                  <ShieldCheck size={18} />
                </div>
                <span className="font-bold text-base tracking-tight text-foreground">
                  SecureAuth
                </span>
              </Link>
              <p className="text-xs text-muted-foreground max-w-sm">
                Sistem autentikasi terenkripsi end-to-end berbasis Node.js,
                Next.js, & MFA TOTP.
              </p>
            </div>

            {/* Quick Links */}
            <div className="flex items-center gap-6 text-xs font-medium text-muted-foreground">
              <p>
                © {new Date().getFullYear()} SecureAuth. Proyek Portofolio
                Keamanan Web.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
