import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SecureAuth - Modern MFA & TOTP Authentication System",
  description:
    "End-to-end encrypted authentication system powered by TOTP multi-factor authentication, stateless JWTs, and backup recovery codes.",
  keywords: [
    "Authentication",
    "MFA",
    "TOTP",
    "Cybersecurity",
    "Next.js",
    "React",
    "Security Portfolio",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="h-full w-full font-sans bg-background text-foreground overflow-hidden selection:bg-primary/20">
        {children}
      </body>
    </html>
  );
}
