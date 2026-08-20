"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  KeyRound,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import LoadingScreen from "@/components/LoadingScreen";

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
    const storedTempToken =
      localStorage.getItem("tempToken") || sessionStorage.getItem("tempToken");

    if (accessToken) {
      router.replace("/dashboard");
      return;
    }

    if (!storedTempToken) {
      router.replace("/login");
      return;
    }

    setTempToken(storedTempToken);
    setIsCheckingSession(false);
  }, [router]);

  const clearTempToken = () => {
    localStorage.removeItem("tempToken");
    sessionStorage.removeItem("tempToken");
  };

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
    return <LoadingScreen message="Mengecek sesi login..." />;
  }

  return (
    <div className="h-screen w-full bg-background text-foreground px-4 py-6 flex items-center justify-center overflow-hidden selection:bg-primary/20">
      <div className="w-full max-w-sm bg-card/60 backdrop-blur-sm border border-border/70 rounded-2xl p-5 sm:p-6 space-y-4 shadow-xs">
        {/* Header & Mode Icon */}
        <div className="text-center space-y-1.5">
          <Link
            href="/login"
            className="group relative p-2.5 bg-primary text-primary-foreground rounded-xl inline-flex items-center justify-center cursor-pointer overflow-hidden transition-all duration-300 hover:shadow-md hover:shadow-primary/20"
            title="Return to Login"
          >
            <div className="transition-all duration-300 ease-in-out group-hover:opacity-0 group-hover:scale-75 group-hover:-rotate-12">
              {useBackupCode ? (
                <KeyRound size={22} />
              ) : (
                <ShieldCheck size={22} />
              )}
            </div>
            <ArrowLeft
              size={22}
              className="absolute transition-all duration-300 ease-in-out opacity-0 scale-75 rotate-12 group-hover:opacity-100 group-hover:scale-100 group-hover:rotate-0"
            />
          </Link>
          <h1 className="text-base sm:text-lg font-bold tracking-tight">
            {useBackupCode ? "Use Backup Code" : "Two-Factor Verification"}
          </h1>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {useBackupCode
              ? "Enter one of your previously saved backup codes."
              : "Enter the 6-digit code from your authenticator app."}
          </p>
        </div>

        {/* Error Message Alert */}
        {errorMessage && (
          <div className="p-2.5 bg-destructive/10 border border-destructive/20 text-destructive text-xs rounded-xl flex items-center gap-2">
            <AlertCircle size={15} className="shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {!useBackupCode ? (
          /* Form 6-Digit TOTP Code */
          <form onSubmit={handleVerifyTotp} className="space-y-3 pt-1">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground/90 block">
                6-Digit Verification Code
              </label>
              <input
                type="text"
                maxLength={6}
                required
                placeholder="123456"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full text-center tracking-widest font-mono text-lg py-2 bg-background/80 border border-border/80 rounded-lg outline-none focus:border-primary transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading || code.length !== 6}
              className="w-full py-2 bg-primary text-primary-foreground font-semibold text-xs rounded-lg hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Verifying...
                </>
              ) : (
                <>
                  Verify & Sign In
                  <ArrowRight size={14} />
                </>
              )}
            </button>
          </form>
        ) : (
          /* Form Backup Code */
          <form onSubmit={handleVerifyBackup} className="space-y-3 pt-1">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground/90 block">
                Backup Code (Format: XXXX-XXXX)
              </label>
              <input
                type="text"
                required
                placeholder="A1B2-C3D4"
                value={backupCode}
                onChange={(e) => setBackupCode(e.target.value)}
                className="w-full text-center tracking-widest font-mono text-sm py-2 bg-background/80 border border-border/80 rounded-lg outline-none focus:border-primary transition-colors uppercase"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading || !backupCode.trim()}
              className="w-full py-2 bg-primary text-primary-foreground font-semibold text-xs rounded-lg hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Verifying...
                </>
              ) : (
                <>
                  Verify Backup Code
                  <ArrowRight size={14} />
                </>
              )}
            </button>
          </form>
        )}

        <div className="pt-1 text-center">
          <button
            type="button"
            onClick={() => {
              setErrorMessage("");
              setUseBackupCode(!useBackupCode);
            }}
            className="text-xs text-primary hover:underline font-semibold inline-flex items-center gap-1 cursor-pointer transition-all"
          >
            {useBackupCode ? (
              <>
                <ArrowLeft size={13} /> Back to Authenticator Code
              </>
            ) : (
              "Lost access to phone? Use Backup Code"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
