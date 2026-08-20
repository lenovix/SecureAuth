"use client";

import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { ShieldCheck, Copy, Check } from "lucide-react";
import { MFAOtpInput } from "@/components/mfa-otp-input";

export default function MFASetupPage() {
  const secretKey = "JBSWY3DPEHPK3PXP";
  const otpauthUri = `otpauth://totp/SecureAuth:user@example.com?secret=${secretKey}&issuer=SecureAuth`;

  const [otp, setOtp] = useState("");
  const [copied, setCopied] = useState(false);

  const handleCopySecret = () => {
    navigator.clipboard.writeText(secretKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    alert(`Memverifikasi OTP: ${otp}`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 text-foreground">
      <div className="max-w-md w-full bg-card rounded-xl shadow-lg border border-border p-6 space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-secondary text-secondary-foreground rounded-full mb-1">
            <ShieldCheck size={28} />
          </div>
          <h1 className="text-2xl font-bold">Setup MFA</h1>
          <p className="text-sm text-muted-foreground">
            Pindai QR Code menggunakan aplikasi Google Authenticator atau Authy.
          </p>
        </div>

        <div className="flex flex-col items-center justify-center p-4 bg-muted rounded-lg border border-border">
          <QRCodeSVG value={otpauthUri} size={180} level="M" />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-muted-foreground uppercase">
            Atau Masukkan Secret Key Secara Manual
          </label>
          <div className="flex items-center justify-between bg-muted p-2.5 rounded-lg border border-border font-mono text-sm">
            <span>{secretKey}</span>
            <button
              onClick={handleCopySecret}
              className="text-muted-foreground hover:text-foreground p-1 rounded"
            >
              {copied ? (
                <Check size={18} className="text-green-600" />
              ) : (
                <Copy size={18} />
              )}
            </button>
          </div>
        </div>

        <form onSubmit={handleVerify} className="space-y-4">
          <div className="space-y-2 text-center">
            <label className="text-sm font-medium text-foreground">
              Masukkan 6 Digit Kode Konfirmasi
            </label>
            <MFAOtpInput value={otp} onChange={setOtp} />
          </div>

          <button
            type="submit"
            disabled={otp.length !== 6}
            className="w-full py-2.5 px-4 bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-50 font-medium rounded-lg transition-all"
          >
            Aktivasi MFA
          </button>
        </form>
      </div>
    </div>
  );
}
