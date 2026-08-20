import Link from "next/link";
import {
  ShieldCheck,
  Key,
  QrCode,
  Lock,
  ArrowRight,
  ShieldAlert,
  CheckCircle,
  Code2,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Navigation Bar */}
      <header className="border-b border-border bg-card/50 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 hover:opacity-90 transition-opacity cursor-pointer w-fit"
          >
            <div className="p-2 bg-primary text-primary-foreground rounded-lg">
              <ShieldCheck size={20} />
            </div>
            <span className="font-bold text-lg tracking-tight">SecureAuth</span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-medium hover:text-primary transition-colors"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 text-sm font-medium bg-primary text-primary-foreground hover:opacity-90 rounded-lg transition-all"
            >
              Mulai Demo
            </Link>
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

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              href="/register"
              className="w-full sm:w-auto px-6 py-3 bg-primary text-primary-foreground font-semibold rounded-lg hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-md"
            >
              Coba Registrasi & Setup MFA
              <ArrowRight size={18} />
            </Link>
            <Link
              href="/login"
              className="w-full sm:w-auto px-6 py-3 bg-secondary text-secondary-foreground font-semibold rounded-lg hover:bg-secondary/80 transition-all border border-border flex items-center justify-center gap-2"
            >
              Demo Verifikasi Login
            </Link>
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
      <footer className="border-t border-border py-8 bg-card/30">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>© SecureAuth - Proyek Portofolio Autentikasi.</p>
          <div className="flex items-center gap-4">
            <Link
              href="/mfa/setup"
              className="hover:text-foreground transition-colors"
            >
              Setup MFA
            </Link>
            <Link
              href="/mfa/verify"
              className="hover:text-foreground transition-colors"
            >
              Verifikasi
            </Link>
            <Link
              href="/dashboard"
              className="hover:text-foreground transition-colors"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
