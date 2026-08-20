"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  QrCode,
  KeyRound,
  Copy,
  Check,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";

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

  // Load Setup Data saat komponen mount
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

  // Handle submit verifikasi kode 6-digit pertama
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

      // Simpan backup codes & lanjut ke Step 2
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
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-xs text-muted-foreground">
        Mengecek sesi...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-card border border-border rounded-xl p-6 md:p-8 space-y-6 shadow-sm">
        {/* Step 1: Scan QR Code */}
        {step === 1 && (
          <>
            <div className="text-center space-y-2">
              <Link
                href="/login"
                className="group relative p-3 bg-primary text-primary-foreground rounded-xl inline-flex items-center justify-center cursor-pointer overflow-hidden transition-all duration-300 hover:shadow-md mb-1"
                title="Kembali ke Beranda"
              >
                <QrCode
                  size={28}
                  className="transition-all duration-300 ease-in-out group-hover:opacity-0 group-hover:scale-75 group-hover:-rotate-12"
                />
                <ArrowLeft
                  size={28}
                  className="absolute transition-all duration-300 ease-in-out opacity-0 scale-75 rotate-12 group-hover:opacity-100 group-hover:scale-100 group-hover:rotate-0"
                />
              </Link>
              <h1 className="text-2xl font-bold tracking-tight">
                Setup Authenticator
              </h1>
              <p className="text-xs text-muted-foreground">
                Pindai QR Code di bawah menggunakan Google Authenticator atau
                Authy.
              </p>
            </div>

            {errorMessage && (
              <div className="p-3 bg-destructive/10 border border-destructive/20 text-destructive text-xs rounded-lg flex items-center gap-2">
                <AlertCircle size={16} className="shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {isLoading ? (
              <div className="text-center py-8 text-xs text-muted-foreground">
                Memuat QR Code...
              </div>
            ) : (
              <div className="space-y-4">
                {/* QR Code Frame */}
                <div className="flex justify-center p-4 bg-white rounded-xl border border-border w-fit mx-auto">
                  {qrCodeUrl && (
                    <Image
                      src={qrCodeUrl}
                      alt="MFA QR Code"
                      width={180}
                      height={180}
                      unoptimized
                    />
                  )}
                </div>

                {/* Secret Key Fallback */}
                <div className="space-y-1.5 text-center">
                  <span className="text-[10px] uppercase font-semibold text-muted-foreground block">
                    Atau Masukkan Kunci Manual:
                  </span>
                  <div className="flex items-center justify-between gap-2 font-mono text-xs bg-muted p-2 rounded-lg max-w-xs mx-auto border border-border">
                    <span className="tracking-wider truncate select-all px-1 font-semibold text-foreground">
                      {secret}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(secret)}
                      className="p-1 hover:text-primary transition-colors shrink-0 text-muted-foreground"
                      title="Salin Kunci Manual"
                    >
                      {copiedSecret ? (
                        <Check size={14} className="text-emerald-500" />
                      ) : (
                        <Copy size={14} />
                      )}
                    </button>
                  </div>
                </div>

                {/* Form Kode 6-Digit */}
                <form onSubmit={handleVerify} className="space-y-3 pt-2">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">
                      Masukkan 6-Digit Kode
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      required
                      placeholder="123456"
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value)}
                      className="w-full text-center tracking-widest font-mono text-lg py-2 bg-background border border-border rounded-lg outline-none focus:border-primary transition-colors"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting || verificationCode.length !== 6}
                    className="w-full py-2.5 bg-primary text-primary-foreground font-semibold text-sm rounded-lg hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? "Verifikasi..." : "Verifikasi & Aktifkan"}
                    <ShieldCheck size={16} />
                  </button>
                </form>
              </div>
            )}
          </>
        )}

        {/* Step 2: Backup Codes Display */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <div className="inline-flex p-3 bg-emerald-500/10 text-emerald-500 rounded-xl mb-1 border border-emerald-500/20">
                <CheckCircle2 size={28} />
              </div>
              <h1 className="text-2xl font-bold tracking-tight">
                MFA Berhasil Aktif!
              </h1>
              <p className="text-xs text-muted-foreground">
                Simpan Backup Codes ini di tempat aman. Gunakan kode ini jika
                Anda kehilangan akses ke HP Anda.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 p-3 bg-muted rounded-xl font-mono text-xs">
              {backupCodes.map((code, idx) => (
                <div
                  key={idx}
                  className="p-2 bg-background border border-border rounded text-center"
                >
                  {code}
                </div>
              ))}
            </div>

            <button
              onClick={() => router.push("/dashboard")}
              className="w-full py-2.5 bg-primary text-primary-foreground font-semibold text-sm rounded-lg hover:opacity-90 transition-all flex items-center justify-center gap-2"
            >
              Lanjut ke Dashboard
              <ArrowRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
