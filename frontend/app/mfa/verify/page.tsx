"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  KeyRound,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";

export default function MFAVerifyPage() {
  const router = useRouter();
  const [useBackupCode, setUseBackupCode] = useState(false);
  const [code, setCode] = useState("");
  const [backupCode, setBackupCode] = useState("");
  const [tempToken, setTempToken] = useState("");
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const accessToken = localStorage.getItem("accessToken");
    // Cek tempToken di localStorage atau sessionStorage
    const storedTempToken =
      localStorage.getItem("tempToken") || sessionStorage.getItem("tempToken");

    // 1. Jika sudah punya accessToken (sudah login penuh), langsung ke Dashboard
    if (accessToken) {
      router.replace("/dashboard");
      return;
    }

    // 2. Jika tidak ada tempToken (belum isi password di /login), kembalikan ke /login
    if (!storedTempToken) {
      router.replace("/login");
      return;
    }

    setTempToken(storedTempToken);
    setIsCheckingSession(false);
  }, [router]);

  // Hapus Temp Token dari storage
  const clearTempToken = () => {
    localStorage.removeItem("tempToken");
    sessionStorage.removeItem("tempToken");
  };

  // Handle Verifikasi TOTP Code 6-Digit
  const handleVerifyTotp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setIsLoading(true);

    try {
      const res = await fetch("http://localhost:5000/api/mfa/verify-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tempToken, code }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memverifikasi kode.");

      // Simpan Access Token & hapus Temp Token
      localStorage.setItem("accessToken", data.accessToken);
      localStorage.setItem("user", JSON.stringify(data.user));
      clearTempToken();

      router.push("/dashboard");
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Terjadi kesalahan.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Verifikasi Backup Code
  const handleVerifyBackup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setIsLoading(true);

    try {
      const res = await fetch("http://localhost:5000/api/mfa/verify-backup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tempToken, backupCode }),
      });

      const data = await res.json();
      if (!res.ok)
        throw new Error(data.error || "Gagal memverifikasi Backup Code.");

      // Simpan Access Token & hapus Temp Token
      localStorage.setItem("accessToken", data.accessToken);
      localStorage.setItem("user", JSON.stringify(data.user));
      clearTempToken();

      router.push("/dashboard");
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Terjadi kesalahan.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (isCheckingSession) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-xs text-muted-foreground">
        Mengecek sesi...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md bg-card border border-border rounded-xl p-6 md:p-8 space-y-6 shadow-sm">
        <div className="text-center space-y-2">
          <Link
            href="/login"
            className="group relative p-3 bg-primary text-primary-foreground rounded-xl inline-flex items-center justify-center cursor-pointer overflow-hidden transition-all duration-300 hover:shadow-md mb-1"
            title="Kembali ke Beranda"
          >
            <div className="transition-all duration-300 ease-in-out group-hover:opacity-0 group-hover:scale-75 group-hover:-rotate-12">
              {useBackupCode ? (
                <KeyRound size={28} />
              ) : (
                <ShieldCheck size={28} />
              )}
            </div>
            <ArrowLeft
              size={28}
              className="absolute transition-all duration-300 ease-in-out opacity-0 scale-75 rotate-12 group-hover:opacity-100 group-hover:scale-100 group-hover:rotate-0"
            />
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">
            {useBackupCode ? "Gunakan Backup Code" : "Verifikasi Dua Langkah"}
          </h1>
          <p className="text-xs text-muted-foreground">
            {useBackupCode
              ? "Masukkan salah satu kode cadangan yang telah Anda simpan sebelumnya."
              : "Masukkan 6-digit kode dari aplikasi Authenticator Anda."}
          </p>
        </div>

        {errorMessage && (
          <div className="p-3 bg-destructive/10 border border-destructive/20 text-destructive text-xs rounded-lg flex items-center gap-2">
            <AlertCircle size={16} className="shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {!useBackupCode ? (
          /* Form Kode TOTP 6-Digit */
          <form onSubmit={handleVerifyTotp} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold">
                Kode Verifikasi 6-Digit
              </label>
              <input
                type="text"
                maxLength={6}
                required
                placeholder="123456"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full text-center tracking-widest font-mono text-xl py-2.5 bg-background border border-border rounded-lg outline-none focus:border-primary transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading || code.length !== 6}
              className="w-full py-2.5 bg-primary text-primary-foreground font-semibold text-sm rounded-lg hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
            >
              {isLoading ? "Memverifikasi..." : "Verifikasi & Masuk"}
              {!isLoading && <ArrowRight size={16} />}
            </button>
          </form>
        ) : (
          /* Form Backup Code */
          <form onSubmit={handleVerifyBackup} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold">
                Backup Code (Format: XXXX-XXXX)
              </label>
              <input
                type="text"
                required
                placeholder="A1B2-C3D4"
                value={backupCode}
                onChange={(e) => setBackupCode(e.target.value)}
                className="w-full text-center tracking-widest font-mono text-base py-2.5 bg-background border border-border rounded-lg outline-none focus:border-primary transition-colors uppercase"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading || !backupCode.trim()}
              className="w-full py-2.5 bg-primary text-primary-foreground font-semibold text-sm rounded-lg hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
            >
              {isLoading ? "Memverifikasi..." : "Verifikasi Backup Code"}
              {!isLoading && <ArrowRight size={16} />}
            </button>
          </form>
        )}

        {/* Switch Metode Verifikasi */}
        <div className="pt-2 text-center">
          <button
            type="button"
            onClick={() => {
              setErrorMessage("");
              setUseBackupCode(!useBackupCode);
            }}
            className="text-xs text-primary hover:underline font-semibold inline-flex items-center gap-1"
          >
            {useBackupCode ? (
              <>
                <ArrowLeft size={14} /> Kembalikan ke Kode Authenticator
              </>
            ) : (
              "Kehilangan akses HP? Gunakan Backup Code"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
