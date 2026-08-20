"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  QrCode,
  Copy,
  Check,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import LoadingScreen from "@/components/LoadingScreen";

export default function MFASetupPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1); // Step 1: Scan QR, Step 2: Backup Codes
  const [qrCodeUrl, setQrCodeUrl] = useState<string>("");
  const [secret, setSecret] = useState<string>("");
  const [verificationCode, setVerificationCode] = useState<string>("");
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [copiedSecret, setCopiedSecret] = useState<boolean>(false);

  useEffect(() => {
    const fetchMfaSetup = async () => {
      const token = localStorage.getItem("accessToken");
      if (!token) {
        router.replace("/login");
      } else {
        setIsCheckingSession(false);
      }

      try {
        const res = await fetch("http://localhost:5000/api/mfa/setup", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Gagal memuat QR code.");

        setQrCodeUrl(data.qrCodeUrl);
        setSecret(data.secret);
      } catch (err) {
        setErrorMessage(
          err instanceof Error ? err.message : "Terjadi kesalahan.",
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchMfaSetup();
  }, [router]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    const token = localStorage.getItem("accessToken");

    try {
      const res = await fetch("http://localhost:5000/api/mfa/enable", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          token: verificationCode,
          secret,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memverifikasi kode.");

      setBackupCodes(data.backupCodes);
      setStep(2);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Verifikasi gagal.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSecret(true);
    setTimeout(() => setCopiedSecret(false), 2000);
  };

  if (isCheckingSession) {
    return <LoadingScreen message="Mengecek sesi login..." />;
  }

  return (
    <div className="h-screen w-full bg-background text-foreground px-4 py-6 flex items-center justify-center overflow-hidden selection:bg-primary/20">
      <div className="w-full max-w-sm bg-card/60 backdrop-blur-sm border border-border/70 rounded-2xl p-5 sm:p-6 space-y-4 shadow-xs">
        {/* Scan QR Code */}
        {step === 1 && (
          <>
            <div className="text-center space-y-1.5">
              <Link
                href="/dashboard"
                className="group relative p-2.5 bg-primary text-primary-foreground rounded-xl inline-flex items-center justify-center cursor-pointer overflow-hidden transition-all duration-300 hover:shadow-md hover:shadow-primary/20"
                title="Return to Dashboard"
              >
                <QrCode
                  size={22}
                  className="transition-all duration-300 ease-in-out group-hover:opacity-0 group-hover:scale-75 group-hover:-rotate-12"
                />
                <ArrowLeft
                  size={22}
                  className="absolute transition-all duration-300 ease-in-out opacity-0 scale-75 rotate-12 group-hover:opacity-100 group-hover:scale-100 group-hover:rotate-0"
                />
              </Link>
              <h1 className="text-base sm:text-lg font-bold tracking-tight">
                Setup Authenticator
              </h1>
              <p className="text-xs text-muted-foreground">
                Scan the QR code below using Google Authenticator or Authy.
              </p>
            </div>

            {errorMessage && (
              <div className="p-2.5 bg-destructive/10 border border-destructive/20 text-destructive text-xs rounded-xl flex items-center gap-2">
                <AlertCircle size={15} className="shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {isLoading ? (
              <div className="text-center py-10 text-xs text-muted-foreground flex flex-col items-center justify-center gap-2">
                <Loader2 size={20} className="animate-spin text-primary" />
                <span>Loading QR Code...</span>
              </div>
            ) : (
              <div className="space-y-3.5">
                {/* QR Code Frame */}
                <div className="flex justify-center p-3 bg-white rounded-xl border border-border/80 w-fit mx-auto shadow-xs">
                  {qrCodeUrl && (
                    <Image
                      src={qrCodeUrl}
                      alt="MFA QR Code"
                      width={130}
                      height={130}
                      unoptimized
                    />
                  )}
                </div>

                <div className="space-y-1 text-center">
                  <span className="text-[10px] uppercase font-semibold text-muted-foreground block tracking-wider">
                    Or Enter Key Manually:
                  </span>
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px] bg-muted/60 p-2 rounded-lg max-w-xs mx-auto border border-border/60">
                    <span className="tracking-wider truncate select-all px-1 font-semibold text-foreground">
                      {secret}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(secret)}
                      className="p-1 hover:text-primary transition-colors shrink-0 text-muted-foreground cursor-pointer"
                      title="Copy Manual Key"
                    >
                      {copiedSecret ? (
                        <Check size={13} className="text-emerald-500" />
                      ) : (
                        <Copy size={13} />
                      )}
                    </button>
                  </div>
                </div>

                <form onSubmit={handleVerify} className="space-y-3 pt-1">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-foreground/90 block">
                      Enter 6-Digit Code
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      required
                      placeholder="123456"
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value)}
                      className="w-full text-center tracking-widest font-mono text-base py-1.5 bg-background/80 border border-border/80 rounded-lg outline-none focus:border-primary transition-colors"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting || verificationCode.length !== 6}
                    className="w-full py-2 bg-primary text-primary-foreground font-semibold text-xs rounded-lg hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={14} className="animate-spin" />
                        Verifying...
                      </>
                    ) : (
                      <>
                        Verify & Enable
                        <ShieldCheck size={14} />
                      </>
                    )}
                  </button>
                </form>
              </div>
            )}
          </>
        )}

        {/* Backup Codes Display */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="text-center space-y-1.5">
              <div className="inline-flex p-2.5 bg-emerald-500/10 text-emerald-500 rounded-xl border border-emerald-500/20">
                <CheckCircle2 size={24} />
              </div>
              <h1 className="text-base sm:text-lg font-bold tracking-tight">
                MFA Successfully Enabled!
              </h1>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Store these backup codes in a safe place. Use them if you lose
                access to your authenticator device.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 p-3 bg-muted/60 rounded-xl font-mono text-xs">
              {backupCodes.map((code, idx) => (
                <div
                  key={idx}
                  className="p-1.5 bg-background/80 border border-border/60 rounded text-center text-[11px] font-semibold text-foreground/90"
                >
                  {code}
                </div>
              ))}
            </div>

            <button
              onClick={() => router.push("/dashboard")}
              className="w-full py-2 bg-primary text-primary-foreground font-semibold text-xs rounded-lg hover:opacity-90 transition-all flex items-center justify-center gap-1.5 shadow-xs cursor-pointer mt-2"
            >
              Continue to Dashboard
              <ArrowRight size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
