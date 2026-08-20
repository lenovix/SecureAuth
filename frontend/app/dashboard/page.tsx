"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  ShieldAlert,
  KeyRound,
  LogOut,
  RefreshCw,
  User,
  Mail,
  Calendar,
  AlertCircle,
  Home,
} from "lucide-react";
import Link from "next/link";
import LoadingScreen from "@/components/LoadingScreen";
import DisableMfaModal from "@/components/DisableMfaModal";
import BackupCodesModal from "@/components/BackupCodesModal";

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
      fetchProfile();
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
      `Store these backup codes in a safe place.\n` +
      `Each code can only be used once for login.\n\n` +
      newBackupCodes.map((code, index) => `${index + 1}. ${code}`).join("\n") +
      `\n\nGenerated Date: ${new Date().toLocaleString("en-US")}\n` +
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
      fetchProfile();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Terjadi kesalahan.",
      );
    } finally {
      setIsDisabling(false);
    }
  };

  if (isLoading) {
    return <LoadingScreen message="Mengecek sesi login..." />;
  }

  return (
    <div className="h-screen w-full bg-background text-foreground px-6 py-4 flex flex-col overflow-hidden selection:bg-primary/20">
      <div className="max-w-4xl w-full mx-auto flex-1 flex flex-col justify-between gap-4 min-h-0">
        <div className="grid gap-4">
          {/* Header */}
          <div className="flex items-center justify-between bg-card/60 backdrop-blur-sm border border-border/70 p-4 sm:p-5 rounded-2xl shadow-xs shrink-0">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="group relative p-2.5 bg-primary text-primary-foreground rounded-xl inline-flex items-center justify-center cursor-pointer overflow-hidden transition-all duration-300 hover:shadow-md hover:shadow-primary/20"
                title="Return to Home"
              >
                <ShieldCheck
                  size={24}
                  className="transition-all duration-300 ease-in-out group-hover:opacity-0 group-hover:scale-75 group-hover:-rotate-12"
                />
                <Home
                  size={24}
                  className="absolute transition-all duration-300 ease-in-out opacity-0 scale-75 rotate-12 group-hover:opacity-100 group-hover:scale-100 group-hover:rotate-0"
                />
              </Link>
              <div>
                <h1 className="text-base sm:text-lg font-bold tracking-tight">
                  SecureAuth Dashboard
                </h1>
                <p className="text-xs text-muted-foreground">
                  Manage your profile security and authentication preferences.
                </p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-destructive/10 text-destructive border border-destructive/20 hover:bg-destructive hover:text-white transition-all text-xs font-semibold rounded-lg cursor-pointer"
            >
              <LogOut size={14} /> Sign Out
            </button>
          </div>

          {/* Error Message Alert */}
          {errorMessage && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 text-destructive text-xs rounded-xl flex items-center gap-2 shrink-0">
              <AlertCircle size={16} className="shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-auto shrink-0">
            {/* User Profile Card */}
            <div className="bg-card/60 backdrop-blur-sm border border-border/70 p-5 rounded-2xl space-y-4 shadow-xs flex flex-col justify-between">
              <h2 className="text-xs sm:text-sm font-bold tracking-tight border-b border-border/50 pb-2.5">
                Account Profile Details
              </h2>

              <div className="space-y-3 text-xs flex-1 flex flex-col justify-center">
                <div className="flex items-center gap-3">
                  <User size={16} className="text-muted-foreground shrink-0" />
                  <div>
                    <span className="text-muted-foreground block text-[10px]">
                      Full Name
                    </span>
                    <span className="font-semibold text-foreground/90">
                      {user?.name}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Mail size={16} className="text-muted-foreground shrink-0" />
                  <div>
                    <span className="text-muted-foreground block text-[10px]">
                      Email Address
                    </span>
                    <span className="font-semibold text-foreground/90">
                      {user?.email}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Calendar
                    size={16}
                    className="text-muted-foreground shrink-0"
                  />
                  <div>
                    <span className="text-muted-foreground block text-[10px]">
                      Member Since
                    </span>
                    <span className="font-semibold text-foreground/90">
                      {user?.createdAt
                        ? new Date(user.createdAt).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })
                        : "-"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* MFA Status Card */}
            <div className="bg-card/60 backdrop-blur-sm border border-border/70 p-5 rounded-2xl space-y-3 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-border/50 pb-2.5">
                  <h2 className="text-xs sm:text-sm font-bold tracking-tight">
                    Two-Factor Auth (MFA) Status
                  </h2>
                  {user?.mfaEnabled ? (
                    <span className="px-2.5 py-0.5 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-[10px] font-semibold rounded-full flex items-center gap-1">
                      <ShieldCheck size={12} /> Active (TOTP)
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 bg-amber-500/10 text-amber-500 border border-amber-500/20 text-[10px] font-semibold rounded-full flex items-center gap-1">
                      <ShieldAlert size={12} /> Disabled
                    </span>
                  )}
                </div>

                <p className="text-xs text-muted-foreground mt-2.5 leading-relaxed">
                  {user?.mfaEnabled
                    ? "Your account is secured via TOTP Authenticator apps & AES-256-GCM encrypted keys."
                    : "Your account lacks 2FA protection. Enable Multi-Factor Auth now to enhance security."}
                </p>

                {user?.mfaEnabled && (
                  <div className="mt-3 p-2.5 bg-muted/50 border border-border/30 rounded-xl text-xs">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground text-[11px]">
                        Active Backup Codes Left:
                      </span>
                      <span className="font-mono font-bold text-primary text-xs">
                        {user.backupCodesRemaining} / {user.totalBackupCodes}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-2 flex items-center gap-2">
                {user?.mfaEnabled ? (
                  <>
                    <button
                      onClick={handleRegenerateBackupCodes}
                      disabled={isRegenerating}
                      className="flex-1 py-2 bg-secondary text-secondary-foreground font-semibold text-xs rounded-lg hover:bg-secondary/80 disabled:opacity-50 transition-all flex items-center justify-center gap-1.5 border border-border/50 cursor-pointer"
                    >
                      <RefreshCw
                        size={14}
                        className={isRegenerating ? "animate-spin" : ""}
                      />
                      {isRegenerating ? "Regenerating..." : "Regenerate Codes"}
                    </button>

                    <button
                      onClick={() => {
                        setErrorMessage("");
                        setShowDisableModal(true);
                      }}
                      className="py-2 px-3 bg-destructive/10 text-destructive border border-destructive/20 font-semibold text-xs rounded-lg hover:bg-destructive hover:text-white transition-all flex items-center justify-center gap-1 cursor-pointer"
                    >
                      Disable MFA
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => router.push("/mfa/setup")}
                    className="w-full py-2 bg-primary text-primary-foreground font-semibold text-xs rounded-lg hover:bg-primary/90 transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                  >
                    <KeyRound size={14} /> Enable MFA Now
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="text-center text-[11px] text-muted-foreground shrink-0 border-t border-border/40 pt-3">
          SecureAuth Control Panel • End-to-End Encrypted Session
        </div>
      </div>

      <BackupCodesModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        newBackupCodes={newBackupCodes}
        copiedIndex={copiedIndex}
        copyToClipboard={copyToClipboard}
        downloadBackupCodes={downloadBackupCodes}
      />
      <DisableMfaModal
        isOpen={showDisableModal}
        onClose={() => {
          setShowDisableModal(false);
          setConfirmPassword("");
        }}
        confirmPassword={confirmPassword}
        setConfirmPassword={setConfirmPassword}
        handleDisableMfa={handleDisableMfa}
        isDisabling={isDisabling}
      />
    </div>
  );
}
