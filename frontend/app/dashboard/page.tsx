"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  ShieldAlert,
  Key,
  LogOut,
  User,
  Copy,
  Check,
  RefreshCw,
  Lock,
} from "lucide-react";

export default function DashboardPage() {
  // Mock data user & status MFA (Nanti diintegrasikan dengan API / State Management)
  const [user, setUser] = useState({
    name: "Ichsanul Kamil",
    email: "kamil@example.com",
    mfaEnabled: true,
  });

  const [backupCodes, setBackupCodes] = useState<string[]>([
    "A1B2-C3D4",
    "E5F6-G7H8",
    "I9J0-K1L2",
    "M3N4-O5P6",
    "Q7R8-S9T0",
    "U1V2-W3X4",
  ]);

  const [showBackupModal, setShowBackupModal] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [isRegenerating, setIsRegenerating] = useState(false);

  const handleCopyCode = (code: string, index: number) => {
    navigator.clipboard.writeText(code);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleRegenerateCodes = async () => {
    setIsRegenerating(true);
    // TODO: Panggil API Backend /api/mfa/generate-backup-codes
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setBackupCodes([
      "99AA-88BB",
      "77CC-66DD",
      "55EE-44FF",
      "33GG-22HH",
      "11II-00JJ",
      "99KK-88LL",
    ]);
    setIsRegenerating(false);
  };

  const handleLogout = () => {
    // TODO: Clear Session/JWT Token
    window.location.href = "/login";
  };

  return (
    <div className="min-h-screen bg-background text-foreground p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header Dashboard */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-card border border-border rounded-xl shadow-sm">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-secondary text-secondary-foreground rounded-full">
              <User size={28} />
            </div>
            <div>
              <h1 className="text-xl font-bold">{user.name}</h1>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-destructive/10 text-destructive hover:bg-destructive/20 font-medium rounded-lg text-sm transition-colors"
          >
            <LogOut size={16} /> Keluar
          </button>
        </header>

        {/* Section Status Keamanan */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Kartu Status MFA */}
          <div className="p-6 bg-card border border-border rounded-xl shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Keamanan Akun
              </span>
              {user.mfaEnabled ? (
                <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full border border-emerald-500/20">
                  <ShieldCheck size={14} /> MFA Aktif
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-full border border-amber-500/20">
                  <ShieldAlert size={14} /> Nonaktif
                </span>
              )}
            </div>

            <div>
              <h2 className="text-lg font-bold">
                Autentikasi Dua Langkah (MFA)
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                {user.mfaEnabled
                  ? "Akun Anda dilindungi dengan TOTP Authenticator."
                  : "Aktifkan MFA untuk memberikan lapisan keamanan tambahan pada akun Anda."}
              </p>
            </div>

            <div className="pt-2">
              {user.mfaEnabled ? (
                <button
                  onClick={() => setUser({ ...user, mfaEnabled: false })}
                  className="w-full py-2 px-4 bg-secondary text-secondary-foreground hover:opacity-80 font-medium text-sm rounded-lg transition-all"
                >
                  Nonaktifkan MFA
                </button>
              ) : (
                <Link
                  href="/mfa/setup"
                  className="w-full inline-flex items-center justify-center py-2 px-4 bg-primary text-primary-foreground hover:opacity-90 font-medium text-sm rounded-lg transition-all"
                >
                  Setup MFA Sekarang
                </Link>
              )}
            </div>
          </div>

          {/* Kartu Backup Codes */}
          <div className="p-6 bg-card border border-border rounded-xl shadow-sm space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Pemulihan Darurat
                </span>
                <Key size={18} className="text-muted-foreground" />
              </div>

              <div>
                <h2 className="text-lg font-bold">Backup Codes</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Gunakan kode cadangan jika Anda kehilangan akses ke aplikasi
                  authenticator.
                </p>
              </div>
            </div>

            <div className="pt-2">
              <button
                disabled={!user.mfaEnabled}
                onClick={() => setShowBackupModal(true)}
                className="w-full py-2 px-4 bg-secondary text-secondary-foreground hover:opacity-80 disabled:opacity-50 font-medium text-sm rounded-lg transition-all flex items-center justify-center gap-2"
              >
                <Lock size={16} /> Lihat Backup Codes
              </button>
            </div>
          </div>
        </div>

        {/* MODAL BACKUP CODES */}
        {showBackupModal && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-card border border-border rounded-xl shadow-2xl p-6 space-y-6">
              <div className="space-y-2 text-center">
                <div className="inline-flex p-3 bg-secondary text-secondary-foreground rounded-full">
                  <Key size={24} />
                </div>
                <h3 className="text-xl font-bold">Backup Codes Anda</h3>
                <p className="text-xs text-muted-foreground">
                  Simpan kode-kode ini di tempat yang aman. Setiap kode hanya
                  dapat digunakan 1 kali.
                </p>
              </div>

              {/* Grid Kode Cadangan */}
              <div className="grid grid-cols-2 gap-2 p-3 bg-muted rounded-lg font-mono text-sm">
                {backupCodes.map((code, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2 bg-background border border-border rounded"
                  >
                    <span>{code}</span>
                    <button
                      onClick={() => handleCopyCode(code, idx)}
                      className="text-muted-foreground hover:text-foreground p-1"
                    >
                      {copiedIndex === idx ? (
                        <Check size={14} className="text-emerald-500" />
                      ) : (
                        <Copy size={14} />
                      )}
                    </button>
                  </div>
                ))}
              </div>

              {/* Actions Modal */}
              <div className="space-y-2">
                <button
                  onClick={handleRegenerateCodes}
                  disabled={isRegenerating}
                  className="w-full py-2 px-4 bg-secondary text-secondary-foreground hover:opacity-80 disabled:opacity-50 text-xs font-medium rounded-lg transition-all flex items-center justify-center gap-2"
                >
                  <RefreshCw
                    size={14}
                    className={isRegenerating ? "animate-spin" : ""}
                  />
                  Generate Kode Baru
                </button>

                <button
                  onClick={() => setShowBackupModal(false)}
                  className="w-full py-2 px-4 bg-primary text-primary-foreground hover:opacity-90 text-sm font-medium rounded-lg transition-all"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
