import { Request, Response } from "express";
import speakeasy from "speakeasy";
import QRCode from "qrcode";
import bcrypt from "bcrypt";
import crypto from "crypto";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import { encrypt } from "../lib/crypto";
import { decrypt } from "../lib/crypto";
import { prisma } from "../lib/prisma";
import { verifyTempToken, signAccessToken } from "../lib/jwt";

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
      window: 2, // window: 1 ~ ±30 detik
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

/**
 * POST /api/mfa/verify-login
 * Memverifikasi 6-digit kode TOTP menggunakan tempToken
 */
export async function verifyLoginMfaHandler(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const { tempToken, code } = req.body;

    if (!tempToken || !code) {
      res
        .status(400)
        .json({ error: "TempToken dan kode verifikasi wajib diisi." });
      return;
    }

    // 1. Verifikasi TempToken
    let decoded;
    try {
      decoded = verifyTempToken(tempToken);
    } catch {
      res.status(401).json({
        error: "Sesi sementara telah kadaluarsa. Silakan login kembali.",
      });
      return;
    }

    // 2. Ambil MFA Secret terenkripsi dari DB
    const mfaSecret = await prisma.mfaSecret.findUnique({
      where: { userId: decoded.userId },
    });

    if (!mfaSecret) {
      res
        .status(400)
        .json({ error: "MFA belum dikonfigurasi untuk akun ini." });
      return;
    }

    // 3. Dekripsi secret menggunakan AES-256-GCM helper
    const rawSecret = decrypt(
      mfaSecret.encryptedSecret,
      mfaSecret.iv,
      mfaSecret.authTag,
    );

    // 4. Validasi TOTP Code
    const isVerified = speakeasy.totp.verify({
      secret: rawSecret,
      encoding: "base32",
      token: code,
      window: 2,
    });

    if (!isVerified) {
      res.status(400).json({ error: "Kode MFA tidak valid atau kadaluarsa." });
      return;
    }

    // 5. Ambil data user & terbitkan Full AccessToken
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, name: true, email: true, mfaEnabled: true },
    });

    if (!user) {
      res.status(404).json({ error: "User tidak ditemukan." });
      return;
    }

    const accessToken = signAccessToken({
      userId: user.id,
      email: user.email,
    });

    res.status(200).json({
      message: "Verifikasi MFA berhasil.",
      accessToken,
      user,
    });
  } catch (error) {
    console.error("Verify Login MFA Error:", error);
    res.status(500).json({ error: "Gagal memverifikasi kode MFA." });
  }
}

/**
 * POST /api/mfa/verify-backup
 * Memverifikasi 1 buah Backup Code, tandai isUsed = true, lalu terbitkan AccessToken
 */
export async function verifyBackupCodeHandler(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const { tempToken, backupCode } = req.body;

    if (!tempToken || !backupCode) {
      res.status(400).json({ error: "TempToken dan Backup Code wajib diisi." });
      return;
    }

    // 1. Verifikasi TempToken
    let decoded;
    try {
      decoded = verifyTempToken(tempToken);
    } catch {
      res.status(401).json({
        error: "Sesi sementara telah kadaluarsa. Silakan login kembali.",
      });
      return;
    }

    // 2. Ambil semua Backup Code milik user yang BELUM terpakai
    const unusedBackupCodes = await prisma.backupCode.findMany({
      where: {
        userId: decoded.userId,
        isUsed: false,
      },
    });

    if (unusedBackupCodes.length === 0) {
      res
        .status(400)
        .json({ error: "Tidak ada Backup Code aktif yang tersedia." });
      return;
    }

    // 3. Cari dan bandingkan hash kode cadangan
    const cleanedCode = backupCode.trim().toUpperCase();
    let matchedCodeRecord = null;

    for (const record of unusedBackupCodes) {
      const isMatch = await bcrypt.compare(cleanedCode, record.codeHash);
      if (isMatch) {
        matchedCodeRecord = record;
        break;
      }
    }

    if (!matchedCodeRecord) {
      res
        .status(400)
        .json({ error: "Backup Code tidak valid atau sudah digunakan." });
      return;
    }

    // 4. Tandai Backup Code yang dicocokkan sebagai terpakai (isUsed = true)
    await prisma.backupCode.update({
      where: { id: matchedCodeRecord.id },
      data: { isUsed: true },
    });

    // 5. Ambil data user & terbitkan Full AccessToken
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, name: true, email: true, mfaEnabled: true },
    });

    if (!user) {
      res.status(404).json({ error: "User tidak ditemukan." });
      return;
    }

    const accessToken = signAccessToken({
      userId: user.id,
      email: user.email,
    });

    res.status(200).json({
      message: "Verifikasi Backup Code berhasil.",
      accessToken,
      user,
    });
  } catch (error) {
    console.error("Verify Backup Code Error:", error);
    res.status(500).json({ error: "Gagal memverifikasi Backup Code." });
  }
}

/**
 * POST /api/mfa/generate-backup-codes
 * Membuat ulang 6 buah Backup Codes baru & menghapus yang lama
 */
export async function generateBackupCodesHandler(
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    // Pastikan user sudah mengaktifkan MFA
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { mfaEnabled: true },
    });

    if (!user || !user.mfaEnabled) {
      res.status(400).json({
        error:
          "MFA belum diaktifkan. Aktifkan MFA terlebih dahulu untuk membuat Backup Codes.",
      });
      return;
    }

    // Generate 6 kode baru (Format: XXXX-XXXX)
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

    // Hapus kode cadangan lama & simpan yang baru secara atomik
    await prisma.$transaction([
      prisma.backupCode.deleteMany({ where: { userId } }),
      prisma.backupCode.createMany({
        data: backupCodeHashes.map((codeHash) => ({
          userId,
          codeHash,
        })),
      }),
    ]);

    res.status(200).json({
      message: "Backup Codes berhasil diperbarui!",
      backupCodes: rawBackupCodes,
    });
  } catch (error) {
    console.error("Generate Backup Codes Error:", error);
    res.status(500).json({ error: "Gagal memperbarui Backup Codes." });
  }
}

/**
 * POST /api/mfa/disable
 * Menonaktifkan MFA pengguna setelah memverifikasi password
 */
export async function disableMfaHandler(
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> {
  try {
    const userId = req.user?.userId;
    const { password } = req.body;

    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    if (!password) {
      res.status(400).json({ error: "Password wajib diisi untuk konfirmasi." });
      return;
    }

    // 1. Ambil data user & password hash
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, passwordHash: true, mfaEnabled: true },
    });

    if (!user) {
      res.status(404).json({ error: "User tidak ditemukan." });
      return;
    }

    if (!user.mfaEnabled) {
      res.status(400).json({ error: "MFA sudah dalam status non-aktif." });
      return;
    }

    // 2. Verifikasi konfirmasi Password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      res.status(400).json({ error: "Password yang Anda masukkan salah." });
      return;
    }

    // 3. Hapus MFA Secret & Backup Codes, lalu update mfaEnabled = false
    await prisma.$transaction([
      prisma.mfaSecret.deleteMany({ where: { userId } }),
      prisma.backupCode.deleteMany({ where: { userId } }),
      prisma.user.update({
        where: { id: userId },
        data: { mfaEnabled: false },
      }),
    ]);

    res.status(200).json({
      message: "MFA berhasil dinonaktifkan.",
    });
  } catch (error) {
    console.error("Disable MFA Error:", error);
    res.status(500).json({ error: "Gagal menonaktifkan MFA." });
  }
}
