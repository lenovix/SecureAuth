"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  ShieldAlert,
  KeyRound,
  LogOut,
  RefreshCw,
  Copy,
  Check,
  User,
  Mail,
  Calendar,
  AlertCircle,
  Download,
  Home,
} from "lucide-react";
import Link from "next/link";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  mfaEnabled: boolean;
  createdAt: string;
  backupCodesRemaining: number;
  totalBackupCodes: number;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [newBackupCodes, setNewBackupCodes] = useState<string[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [showDisableModal, setShowDisableModal] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isDisabling, setIsDisabling] = useState(false);

  const fetchProfile = async () => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      router.push("/login");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/api/user/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        throw new Error("Sesi tidak valid, silakan login kembali.");
      }

      const data = await res.json();
      setUser(data.user);
    } catch (err) {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("user");
      router.push("/login");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [router]);

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    router.push("/");
  };

  const handleRegenerateBackupCodes = async () => {
    setIsRegenerating(true);
    setErrorMessage("");
    const token = localStorage.getItem("accessToken");

    try {
      const res = await fetch(
        "http://localhost:5000/api/mfa/generate-backup-codes",
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      const data = await res.json();
      if (!res.ok)
        throw new Error(data.error || "Gagal memperbarui Backup Codes.");

      setNewBackupCodes(data.backupCodes);
      setShowModal(true);
      fetchProfile(); // Refresh sisa backup codes
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Terjadi kesalahan.",
      );
    } finally {
      setIsRegenerating(false);
    }
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const downloadBackupCodes = () => {
    const content =
      `=====================================\nSECUREAUTH - BACKUP CODES\n=====================================\n\n` +
      `Simpan kode cadangan ini di tempat yang aman.\n` +
      `Setiap kode hanya dapat digunakan 1 kali untuk login.\n\n` +
      newBackupCodes.map((code, index) => `${index + 1}. ${code}`).join("\n") +
      `\n\nTanggal Dibuat: ${new Date().toLocaleString("id-ID")}\n` +
      `=====================================`;

    const element = document.createElement("a");
    const file = new Blob([content], { type: "text/plain;charset=utf-8" });
    element.href = URL.createObjectURL(file);
    element.download = `backup-codes-${Date.now()}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleDisableMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsDisabling(true);
    setErrorMessage("");

    const token = localStorage.getItem("accessToken");

    try {
      const res = await fetch("http://localhost:5000/api/mfa/disable", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ password: confirmPassword }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menonaktifkan MFA.");

      setShowDisableModal(false);
      setConfirmPassword("");
      fetchProfile(); // Refresh status MFA di dashboard
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Terjadi kesalahan.",
      );
    } finally {
      setIsDisabling(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-xs text-muted-foreground">
        Memuat data akun...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header Dashboard */}
        <div className="flex items-center justify-between bg-card border border-border p-6 rounded-xl shadow-sm">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="group relative p-3 bg-primary text-primary-foreground rounded-xl inline-flex items-center justify-center cursor-pointer overflow-hidden transition-all duration-300 hover:shadow-md"
              title="Kembali ke Beranda"
            >
              <ShieldCheck
                size={28}
                className="transition-all duration-300 ease-in-out group-hover:opacity-0 group-hover:scale-75 group-hover:-rotate-12"
              />
              <Home
                size={28}
                className="absolute transition-all duration-300 ease-in-out opacity-0 scale-75 rotate-12 group-hover:opacity-100 group-hover:scale-100 group-hover:rotate-0"
              />
            </Link>
            <div>
              <h1 className="text-xl font-bold tracking-tight">
                SecureAuth Dashboard
              </h1>
              <p className="text-xs text-muted-foreground">
                Pusat kontrol autentikasi dan keamanan akun Anda.
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-3 py-2 bg-destructive/10 text-destructive border border-destructive/20 hover:bg-destructive hover:text-white transition-all text-xs font-semibold rounded-lg"
          >
            <LogOut size={14} /> Keluar
          </button>
        </div>

        {errorMessage && (
          <div className="p-3 bg-destructive/10 border border-destructive/20 text-destructive text-xs rounded-lg flex items-center gap-2">
            <AlertCircle size={16} className="shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Informasi Profil & Keamanan */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card Profil User */}
          <div className="bg-card border border-border p-6 rounded-xl space-y-4 shadow-sm">
            <h2 className="text-sm font-semibold border-b border-border pb-3">
              Detail Profil Akun
            </h2>

            <div className="space-y-3 text-xs">
              <div className="flex items-center gap-3">
                <User size={16} className="text-muted-foreground" />
                <div>
                  <span className="text-muted-foreground block text-[10px]">
                    Nama Lengkap
                  </span>
                  <span className="font-semibold">{user?.name}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Mail size={16} className="text-muted-foreground" />
                <div>
                  <span className="text-muted-foreground block text-[10px]">
                    Alamat Email
                  </span>
                  <span className="font-semibold">{user?.email}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Calendar size={16} className="text-muted-foreground" />
                <div>
                  <span className="text-muted-foreground block text-[10px]">
                    Terdaftar Pada
                  </span>
                  <span className="font-semibold">
                    {user?.createdAt
                      ? new Date(user.createdAt).toLocaleDateString("id-ID")
                      : "-"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Card Status Keamanan MFA */}
          <div className="bg-card border border-border p-6 rounded-xl space-y-4 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-border pb-3">
                <h2 className="text-sm font-semibold">
                  Status Two-Factor Auth (MFA)
                </h2>
                {user?.mfaEnabled ? (
                  <span className="px-2 py-1 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-[10px] font-semibold rounded-full flex items-center gap-1">
                    <ShieldCheck size={12} /> Aktif (TOTP)
                  </span>
                ) : (
                  <span className="px-2 py-1 bg-amber-500/10 text-amber-500 border border-amber-500/20 text-[10px] font-semibold rounded-full flex items-center gap-1">
                    <ShieldAlert size={12} /> Non-Aktif
                  </span>
                )}
              </div>

              <p className="text-xs text-muted-foreground mt-3">
                {user?.mfaEnabled
                  ? "Akun Anda dilindungi oleh aplikasi Authenticator (TOTP) & AES-256-GCM terenkripsi."
                  : "Akun Anda belum menggunakan proteksi 2FA. Aktifkan sekarang untuk meningkatkan keamanan."}
              </p>

              {user?.mfaEnabled && (
                <div className="mt-4 p-3 bg-muted rounded-lg text-xs space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">
                      Sisa Backup Codes Aktif:
                    </span>
                    <span className="font-mono font-bold text-primary">
                      {user.backupCodesRemaining} / {user.totalBackupCodes}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-4 flex items-center gap-2">
              {user?.mfaEnabled ? (
                <>
                  <button
                    onClick={handleRegenerateBackupCodes}
                    disabled={isRegenerating}
                    className="flex-1 py-2 bg-secondary text-secondary-foreground font-semibold text-xs rounded-lg hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-1.5 border border-border"
                  >
                    <RefreshCw
                      size={14}
                      className={isRegenerating ? "animate-spin" : ""}
                    />
                    {isRegenerating
                      ? "Memperbarui..."
                      : "Buat Ulang Backup Codes"}
                  </button>

                  <button
                    onClick={() => {
                      setErrorMessage("");
                      setShowDisableModal(true);
                    }}
                    className="py-2 px-3 bg-destructive/10 text-destructive border border-destructive/20 font-semibold text-xs rounded-lg hover:bg-destructive hover:text-white transition-all flex items-center justify-center gap-1"
                  >
                    Nonaktifkan MFA
                  </button>
                </>
              ) : (
                <button
                  onClick={() => router.push("/mfa/setup")}
                  className="w-full py-2 bg-primary text-primary-foreground font-semibold text-xs rounded-lg hover:opacity-90 transition-all flex items-center justify-center gap-2"
                >
                  <KeyRound size={14} /> Aktifkan MFA Sekarang
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal Tampilan Backup Codes Baru */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-card border border-border max-w-md w-full rounded-xl p-6 space-y-4 shadow-lg">
            <div className="text-center space-y-1">
              <h3 className="text-lg font-bold">Backup Codes Baru Anda</h3>
              <p className="text-xs text-muted-foreground">
                Kode cadangan lama telah ditarik. Simpan 6 kode baru ini di
                tempat aman.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 p-3 bg-muted rounded-xl font-mono text-xs">
              {newBackupCodes.map((code, idx) => (
                <div
                  key={idx}
                  onClick={() => copyToClipboard(code, idx)}
                  className="p-2 bg-background border border-border rounded text-center cursor-pointer hover:border-primary transition-colors flex items-center justify-center gap-1.5"
                >
                  <span>{code}</span>
                  {copiedIndex === idx ? (
                    <Check size={12} className="text-emerald-500" />
                  ) : (
                    <Copy size={12} className="text-muted-foreground" />
                  )}
                </div>
              ))}
            </div>

            {/* Action Buttons: Download TXT & Copy All */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={downloadBackupCodes}
                className="flex-1 py-2 bg-secondary text-secondary-foreground font-semibold text-xs rounded-lg hover:opacity-90 transition-all flex items-center justify-center gap-1.5 border border-border"
              >
                <Download size={14} /> Simpan ke TXT
              </button>

              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(newBackupCodes.join("\n"));
                  alert("Semua kode berhasil disalin!");
                }}
                className="flex-1 py-2 bg-secondary text-secondary-foreground font-semibold text-xs rounded-lg hover:opacity-90 transition-all flex items-center justify-center gap-1.5 border border-border"
              >
                <Copy size={14} /> Salin Semua
              </button>
            </div>

            <button
              onClick={() => setShowModal(false)}
              className="w-full py-2 bg-primary text-primary-foreground font-semibold text-xs rounded-lg hover:opacity-90 transition-all"
            >
              Saya Sudah Menyimpannya
            </button>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Disable MFA */}
      {showDisableModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-card border border-border max-w-md w-full rounded-xl p-6 space-y-4 shadow-lg">
            <div className="text-center space-y-1">
              <h3 className="text-lg font-bold text-destructive">
                Nonaktifkan Two-Factor Auth?
              </h3>
              <p className="text-xs text-muted-foreground">
                Tindakan ini akan menghapus rahasia TOTP dan seluruh Backup
                Codes Anda. Masukkan password Anda untuk konfirmasi.
              </p>
            </div>

            <form onSubmit={handleDisableMfa} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold">
                  Password Konfirmasi
                </label>
                <input
                  type="password"
                  required
                  placeholder="Masukkan password akun Anda"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-xs outline-none focus:border-primary transition-colors"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowDisableModal(false);
                    setConfirmPassword("");
                  }}
                  className="flex-1 py-2 bg-secondary text-secondary-foreground font-semibold text-xs rounded-lg hover:opacity-90 transition-all"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={isDisabling || !confirmPassword}
                  className="flex-1 py-2 bg-destructive text-white font-semibold text-xs rounded-lg hover:opacity-90 disabled:opacity-50 transition-all"
                >
                  {isDisabling ? "Proses..." : "Ya, Nonaktifkan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
