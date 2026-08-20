"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  User,
  Mail,
  Lock,
  AlertCircle,
  ArrowRight,
  Home,
  Loader2,
} from "lucide-react";
import LoadingScreen from "@/components/LoadingScreen";

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isCheckingSession, setIsCheckingSession] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (token) {
      router.replace("/dashboard");
    } else {
      setIsCheckingSession(false);
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setIsLoading(true);

    try {
      const res = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Gagal melakukan registrasi.");
      }

      localStorage.setItem("accessToken", data.accessToken);
      localStorage.setItem("user", JSON.stringify(data.user));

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
        {/* Header & Logo */}
        <div className="text-center space-y-1.5">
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
          <h1 className="text-lg font-bold tracking-tight">Create Account</h1>
          <p className="text-xs text-muted-foreground">
            Register a new account to experience secure MFA integration.
          </p>
        </div>

        {/* Error Message Alert */}
        {errorMessage && (
          <div className="p-2.5 bg-destructive/10 border border-destructive/20 text-destructive text-xs rounded-xl flex items-center gap-2">
            <AlertCircle size={15} className="shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div className="space-y-1">
            <label className="font-semibold text-foreground/90 block">
              Full Name
            </label>
            <div className="relative">
              <User
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
              />
              <input
                type="text"
                required
                placeholder="John Doe"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="w-full pl-9 pr-3 py-2 bg-background/80 border border-border/80 rounded-lg outline-none focus:border-primary transition-colors text-xs"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-foreground/90 block">
              Email Address
            </label>
            <div className="relative">
              <Mail
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
              />
              <input
                type="email"
                required
                placeholder="name@example.com"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="w-full pl-9 pr-3 py-2 bg-background/80 border border-border/80 rounded-lg outline-none focus:border-primary transition-colors text-xs"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-foreground/90 block">
              Password
            </label>
            <div className="relative">
              <Lock
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
              />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                className="w-full pl-9 pr-3 py-2 bg-background/80 border border-border/80 rounded-lg outline-none focus:border-primary transition-colors text-xs"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2 bg-primary text-primary-foreground font-semibold rounded-lg hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-1.5 shadow-xs cursor-pointer text-xs mt-1"
          >
            {isLoading ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                Creating Account...
              </>
            ) : (
              <>
                Register Now
                <ArrowRight size={14} />
              </>
            )}
          </button>
        </form>

        <p className="text-center text-xs text-muted-foreground pt-1">
          Already have an account?{" "}
          <Link
            href="/login"
            className="text-primary hover:underline font-semibold"
          >
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
}
