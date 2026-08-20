import { Response } from "express";
import speakeasy from "speakeasy";
import QRCode from "qrcode";
import bcrypt from "bcrypt";
import crypto from "crypto";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import { encrypt } from "../lib/crypto";
import { prisma } from "../lib/prisma";

/**
 * POST /api/mfa/setup
 * Generate TOTP secret baru & QR Code Data URI
 */
export async function setupMfaHandler(
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> {
  try {
    const userId = req.user?.userId;
    const email = req.user?.email;

    if (!userId || !email) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    // Generate secret speakeasy
    const secret = speakeasy.generateSecret({
      name: `SecureAuth (${email})`,
      issuer: "SecureAuth App",
    });

    if (!secret.otpauth_url) {
      res.status(500).json({ error: "Gagal membuat URL OTP Auth." });
      return;
    }

    // Generate QR Code Data URI
    const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url);

    res.status(200).json({
      secret: secret.base32, // Dikirim ke FE hanya untuk ditampilkan selama proses setup
      qrCodeUrl,
    });
  } catch (error) {
    console.error("Setup MFA Error:", error);
    res.status(500).json({ error: "Gagal memproses setup MFA." });
  }
}

/**
 * POST /api/mfa/enable
 * Verifikasi kode 6-digit pertama kali, simpan secret terenkripsi AES-256, & terbitkan 6 Backup Codes
 */
export async function enableMfaHandler(
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> {
  try {
    const userId = req.user?.userId;
    const { token, secret } = req.body;

    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    if (!token || !secret) {
      res
        .status(400)
        .json({ error: "Kode token dan secret wajib disertakan." });
      return;
    }

    // Verifikasi token TOTP dengan speakeasy
    const isVerified = speakeasy.totp.verify({
      secret,
      encoding: "base32",
      token,
      window: 1, // Toleransi perbedaan waktu ±30 detik
    });

    if (!isVerified) {
      res.status(400).json({ error: "Kode verifikasi salah atau kadaluarsa." });
      return;
    }

    // Enkripsi secret TOTP dengan AES-256-GCM
    const { encryptedText, iv, authTag } = encrypt(secret);

    // Generate 6 buah Backup Codes alfanumerik (format: XXXX-XXXX)
    const rawBackupCodes: string[] = [];
    const backupCodeHashes: string[] = [];

    for (let i = 0; i < 6; i++) {
      const code = `${crypto.randomBytes(2).toString("hex").toUpperCase()}-${crypto
        .randomBytes(2)
        .toString("hex")
        .toUpperCase()}`;
      rawBackupCodes.push(code);

      const hash = await bcrypt.hash(code, 10);
      backupCodeHashes.push(hash);
    }

    // Transaksi Database Prisma
    await prisma.$transaction([
      // 1. Simpan atau update MfaSecret terenkripsi
      prisma.mfaSecret.upsert({
        where: { userId },
        update: {
          encryptedSecret: encryptedText,
          iv,
          authTag,
        },
        create: {
          userId,
          encryptedSecret: encryptedText,
          iv,
          authTag,
        },
      }),

      // 2. Set mfaEnabled = true pada User
      prisma.user.update({
        where: { id: userId },
        data: { mfaEnabled: true },
      }),

      // 3. Hapus backup codes lama jika ada & simpan backup codes baru
      prisma.backupCode.deleteMany({ where: { userId } }),
      prisma.backupCode.createMany({
        data: backupCodeHashes.map((codeHash) => ({
          userId,
          codeHash,
        })),
      }),
    ]);

    res.status(200).json({
      message: "MFA berhasil diaktifkan!",
      backupCodes: rawBackupCodes, // Tampilkan sekali ini saja ke user
    });
  } catch (error) {
    console.error("Enable MFA Error:", error);
    res.status(500).json({ error: "Gagal mengaktifkan MFA." });
  }
}
