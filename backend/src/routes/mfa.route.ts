import { Router } from "express";
import {
  setupMfaHandler,
  enableMfaHandler,
  verifyLoginMfaHandler,
  verifyBackupCodeHandler,
  generateBackupCodesHandler,
} from "../controllers/mfa.controller";
import { authenticateToken } from "../middlewares/auth.middleware";

const router = Router();

// Endpoint Publik (berbasis TempToken)
router.post("/verify-login", verifyLoginMfaHandler);
router.post("/verify-backup", verifyBackupCodeHandler);

// Endpoint Terproteksi (berbasis AccessToken)
router.post("/setup", authenticateToken, setupMfaHandler);
router.post("/enable", authenticateToken, enableMfaHandler);
router.post(
  "/generate-backup-codes",
  authenticateToken,
  generateBackupCodesHandler,
);

export default router;
