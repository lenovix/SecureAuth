import { Request, Response } from "express";
import bcrypt from "bcrypt";
import { prisma } from "../lib/prisma";
import { signAccessToken, signTempToken } from "../lib/jwt";

/**
 * POST /api/auth/register
 */
export async function registerHandler(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      res.status(400).json({ error: "Nama, email, dan password wajib diisi." });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({ error: "Password minimal 6 karakter." });
      return;
    }

    // Cek apakah email sudah terdaftar
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (existingUser) {
      res.status(400).json({ error: "Email sudah digunakan." });
      return;
    }

    // Hash password dengan Bcrypt
    const passwordHash = await bcrypt.hash(password, 10);

    // Simpan user baru
    const newUser = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        passwordHash,
      },
      select: {
        id: true,
        name: true,
        email: true,
        mfaEnabled: true,
        createdAt: true,
      },
    });

    // Generate Full Access Token
    const accessToken = signAccessToken({
      userId: newUser.id,
      email: newUser.email,
    });

    res.status(201).json({
      message: "Registrasi berhasil.",
      accessToken,
      user: newUser,
    });
  } catch (error) {
    console.error("Register Error:", error);
    res.status(500).json({ error: "Terjadi kesalahan pada server." });
  }
}

/**
 * POST /api/auth/login
 */
export async function loginHandler(req: Request, res: Response): Promise<void> {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: "Email dan password wajib diisi." });
      return;
    }

    // Cari user berdasarkan email
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (!user) {
      res.status(401).json({ error: "Email atau password salah." });
      return;
    }

    // Cocokkan password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      res.status(401).json({ error: "Email atau password salah." });
      return;
    }

    // Jika user mengaktifkan MFA -> Kirim Temporary Token
    if (user.mfaEnabled) {
      const tempToken = signTempToken({
        userId: user.id,
        email: user.email,
      });

      res.status(200).json({
        message: "Kredensial valid. Verifikasi MFA diperlukan.",
        mfaRequired: true,
        tempToken,
      });
      return;
    }

    // Jika MFA tidak aktif -> Kirim Full Access Token
    const accessToken = signAccessToken({
      userId: user.id,
      email: user.email,
    });

    res.status(200).json({
      message: "Login berhasil.",
      mfaRequired: false,
      accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        mfaEnabled: user.mfaEnabled,
      },
    });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ error: "Terjadi kesalahan pada server." });
  }
}
