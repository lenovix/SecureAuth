"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  KeyRound,
  AlertCircle,
  ArrowLeft,
  LifeBuoy,
} from "lucide-react";
import { MFAOtpInput } from "@/components/mfa-otp-input";

export default function MFAVerifyPage() {
  const [useBackupCode, setUseBackupCode] = useState(false);
  const [otp, setOtp] = useState("");
  const [backupCode, setBackupCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage("");

    try {
      // TODO: Panggil API Backend /api/mfa/verify atau /api/mfa/verify-backup
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const codeToVerify = useBackupCode ? backupCode : otp;

      if (codeToVerify.length >= 6) {
        alert("Verifikasi berhasil!");
        window.location.href = "/dashboard";
      } else {
        setErrorMessage("Kode verifikasi tidak valid.");
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Gagal memverifikasi kode.");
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
            {useBackupCode ? (
              <LifeBuoy size={28} className="text-primary" />
            ) : (
              <KeyRound size={28} className="text-primary" />
            )}
          </div>
          <h1 className="text-2xl font-bold">
            {useBackupCode ? "Gunakan Backup Code" : "Verifikasi MFA"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {useBackupCode
              ? "Masukkan salah satu kode cadangan (backup code) yang Anda simpan saat setup."
              : "Masukkan 6 digit kode dari aplikasi authenticator Anda."}
          </p>
        </div>

        {/* Alert Error Message */}
        {errorMessage && (
          <div className="flex items-center gap-2 p-3 bg-destructive/10 text-destructive text-sm rounded-lg border border-destructive/20">
            <AlertCircle size={18} />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleVerify} className="space-y-6">
          {!useBackupCode ? (
            /* Input OTP Normal */
            <div className="space-y-2 text-center">
              <label className="text-sm font-medium text-foreground">
                Kode Autentikasi (TOTP)
              </label>
              <MFAOtpInput value={otp} onChange={setOtp} />
            </div>
          ) : (
            /* Input Backup Code (Format Teks/Alfanumerik) */
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground uppercase">
                Kode Cadangan (8 - 10 Karakter)
              </label>
              <input
                type="text"
                required
                value={backupCode}
                onChange={(e) => setBackupCode(e.target.value.toUpperCase())}
                placeholder="XXXX-XXXX"
                className="w-full text-center tracking-widest font-mono text-lg py-2.5 bg-background border border-input rounded-lg uppercase focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          )}

          <div className="space-y-3">
            <button
              type="submit"
              disabled={
                isLoading ||
                (!useBackupCode
                  ? otp.length !== 6
                  : backupCode.trim().length < 6)
              }
              className="w-full py-2.5 px-4 bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-50 font-medium rounded-lg transition-all flex items-center justify-center gap-2"
            >
              {isLoading ? "Memverifikasi..." : "Verifikasi"}
              <ShieldCheck size={18} />
            </button>

            {/* Toggle Mode Backup Code / TOTP */}
            <button
              type="button"
              onClick={() => {
                setUseBackupCode(!useBackupCode);
                setErrorMessage("");
                setOtp("");
                setBackupCode("");
              }}
              className="w-full py-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              {useBackupCode
                ? "Gunakan Kode Authenticator (TOTP)"
                : "Kehilangan HP? Gunakan Backup Code"}
            </button>
          </div>
        </form>

        {/* Navigation Link */}
        <div className="text-center text-xs text-muted-foreground pt-2 border-t border-border">
          <Link
            href="/login"
            className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft size={14} /> Kembali ke halaman login
          </Link>
        </div>
      </div>
    </div>
  );
}
