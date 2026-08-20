import { Router } from "express";
import {
  setupMfaHandler,
  enableMfaHandler,
  verifyLoginMfaHandler,
  verifyBackupCodeHandler,
  generateBackupCodesHandler,
  disableMfaHandler,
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
router.post("/disable", authenticateToken, disableMfaHandler);

export default router;
