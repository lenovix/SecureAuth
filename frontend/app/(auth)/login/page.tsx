"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Lock,
  Mail,
  ArrowRight,
  KeyRound,
  AlertCircle,
} from "lucide-react";
import { MFAOtpInput } from "@/components/mfa-otp-input";

export default function LoginPage() {
  // Step 1: Input Email & Password
  // Step 2: Input OTP 6-Digit MFA
  const [step, setStep] = useState<1 | 2>(1);

  // Form States
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Temp token dari backend setelah Step 1 berhasil (jika MFA aktif)
  const [tempToken, setTempToken] = useState("");

  // Submit Tahap 1: Validasi Email & Password
  const handleLoginStep1 = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage("");

    try {
      // TODO: Panggil API Backend /api/auth/login
      // Contoh simulasi respon dari backend:
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Skenario Simulasi:
      // Jika backend mendeteksi MFA aktif pada akun ini:
      const requiresMfa = true;

      if (requiresMfa) {
        setTempToken("mock_temp_jwt_token_123");
        setStep(2); // Pindah ke Step 2 (Verifikasi MFA)
      } else {
        // Jika MFA tidak aktif, langsung login & redirect
        alert("Login Berhasil! Mengarahkan ke Dashboard...");
        window.location.href = "/dashboard";
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Email atau password salah.");
    } finally {
      setIsLoading(false);
    }
  };

  // Submit Tahap 2: Validasi Token TOTP
  const handleVerifyMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage("");

    try {
      // TODO: Panggil API Backend /api/auth/mfa-verify dengan { tempToken, otp }
      await new Promise((resolve) => setTimeout(resolve, 1000));

      if (otp === "123456" || otp.length === 6) {
        alert("Verifikasi MFA Berhasil!");
        window.location.href = "/dashboard";
      } else {
        setErrorMessage("Kode MFA tidak valid atau telah kadaluarsa.");
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Gagal memverifikasi kode MFA.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 text-foreground">
      <div className="max-w-md w-full bg-card rounded-xl shadow-lg border border-border p-6 space-y-6">
        {/* Header Icon & Title */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-secondary text-secondary-foreground rounded-full mb-1">
            {step === 1 ? (
              <Lock size={28} />
            ) : (
              <KeyRound size={28} className="text-primary" />
            )}
          </div>
          <h1 className="text-2xl font-bold">
            {step === 1 ? "Masuk ke SecureAuth" : "Verifikasi Dua Langkah"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {step === 1
              ? "Masukkan kredensial akun Anda untuk melanjutkan"
              : "Buka aplikasi authenticator Anda dan masukkan 6 digit kode yang tampil."}
          </p>
        </div>

        {/* Alert Error Message */}
        {errorMessage && (
          <div className="flex items-center gap-2 p-3 bg-destructive/10 text-destructive text-sm rounded-lg border border-destructive/20">
            <AlertCircle size={18} />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* STEP 1: Form Login Email & Password */}
        {step === 1 && (
          <form onSubmit={handleLoginStep1} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground uppercase">
                Email
              </label>
              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-3 top-3 text-muted-foreground"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full pl-10 pr-3 py-2 bg-background border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground uppercase">
                Password
              </label>
              <div className="relative">
                <Lock
                  size={18}
                  className="absolute left-3 top-3 text-muted-foreground"
                />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-3 py-2 bg-background border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-50 font-medium rounded-lg transition-all flex items-center justify-center gap-2"
            >
              {isLoading ? "Memproses..." : "Lanjutkan"}
              <ArrowRight size={18} />
            </button>
          </form>
        )}

        {/* STEP 2: Input Kode OTP MFA */}
        {step === 2 && (
          <form onSubmit={handleVerifyMfa} className="space-y-6">
            <div className="space-y-2 text-center">
              <label className="text-sm font-medium text-foreground">
                Kode Autentikasi (TOTP)
              </label>
              <MFAOtpInput value={otp} onChange={setOtp} />
            </div>

            <div className="space-y-3">
              <button
                type="submit"
                disabled={otp.length !== 6 || isLoading}
                className="w-full py-2.5 px-4 bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-50 font-medium rounded-lg transition-all flex items-center justify-center gap-2"
              >
                {isLoading ? "Memverifikasi..." : "Verifikasi & Masuk"}
                <ShieldCheck size={18} />
              </button>

              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setOtp("");
                  setErrorMessage("");
                }}
                className="w-full py-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                ← Kembali ke Login Email
              </button>
            </div>
          </form>
        )}

        {/* Footer Link */}
        <div className="text-center text-xs text-muted-foreground pt-2 border-t border-border">
          Belum punya akun?{" "}
          <Link
            href="/register"
            className="text-primary font-semibold hover:underline"
          >
            Daftar Sekarang
          </Link>
        </div>
      </div>
    </div>
  );
}
