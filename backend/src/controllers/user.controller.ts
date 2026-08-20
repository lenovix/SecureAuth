import { Response } from "express";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import { prisma } from "../lib/prisma";

/**
 * GET /api/user/profile
 * Mengambil profil user aktif beserta status MFA dan jumlah Backup Codes yang tersisa
 */
export async function getProfileHandler(
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        mfaEnabled: true,
        createdAt: true,
        backupCodes: {
          select: {
            id: true,
            isUsed: true,
            createdAt: true,
          },
        },
      },
    });

    if (!user) {
      res.status(404).json({ error: "User tidak ditemukan." });
      return;
    }

    const unusedBackupCodesCount = user.backupCodes.filter(
      (c) => !c.isUsed,
    ).length;

    res.status(200).json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        mfaEnabled: user.mfaEnabled,
        createdAt: user.createdAt,
        backupCodesRemaining: unusedBackupCodesCount,
        totalBackupCodes: user.backupCodes.length,
      },
    });
  } catch (error) {
    console.error("Get Profile Error:", error);
    res.status(500).json({ error: "Gagal mengambil data profil." });
  }
}
