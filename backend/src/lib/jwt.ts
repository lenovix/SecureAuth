import jwt, { SignOptions } from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || "default_access_secret";
const JWT_TEMP_SECRET = process.env.JWT_TEMP_SECRET || "default_temp_secret";

export interface UserJwtPayload {
  userId: string;
  email: string;
}

export interface TempJwtPayload {
  userId: string;
  email: string;
  mfaPending: true;
}

/**
 * Menerbitkan Full Access Token setelah login/MFA berhasil.
 */
export function signAccessToken(
  payload: UserJwtPayload,
  expiresIn: string = "1d",
): string {
  const options: SignOptions = {
    expiresIn: expiresIn as jwt.SignOptions["expiresIn"],
  };
  return jwt.sign(payload, JWT_SECRET, options);
}

/**
 * Memverifikasi Full Access Token.
 */
export function verifyAccessToken(token: string): UserJwtPayload {
  return jwt.verify(token, JWT_SECRET) as UserJwtPayload;
}

/**
 * Menerbitkan Temporary Token berdurasi pendek (5 menit) untuk tantangan MFA saat login.
 */
export function signTempToken(
  payload: Omit<TempJwtPayload, "mfaPending">,
  expiresIn: string = "5m",
): string {
  const fullPayload: TempJwtPayload = {
    ...payload,
    mfaPending: true,
  };
  const options: SignOptions = {
    expiresIn: expiresIn as jwt.SignOptions["expiresIn"],
  };
  return jwt.sign(fullPayload, JWT_TEMP_SECRET, options);
}

/**
 * Memverifikasi Temporary Token.
 */
export function verifyTempToken(token: string): TempJwtPayload {
  return jwt.verify(token, JWT_TEMP_SECRET) as TempJwtPayload;
}
