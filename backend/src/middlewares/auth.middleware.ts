import { Request, Response, NextFunction } from "express";
import { verifyAccessToken, UserJwtPayload } from "../lib/jwt";

export interface AuthenticatedRequest extends Request {
  user?: UserJwtPayload;
}

export function authenticateToken(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    res.status(401).json({ error: "Akses ditolak. Token tidak ditemukan." });
    return;
  }

  try {
    const decoded = verifyAccessToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(403).json({ error: "Token tidak valid atau telah kadaluarsa." });
  }
}
