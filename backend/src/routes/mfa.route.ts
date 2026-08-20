import { Router } from "express";
import {
  setupMfaHandler,
  enableMfaHandler,
} from "../controllers/mfa.controller";
import { authenticateToken } from "../middlewares/auth.middleware";

const router = Router();

// Endpoint yang memerlukan autentikasi AccessToken
router.post("/setup", authenticateToken, setupMfaHandler);
router.post("/enable", authenticateToken, enableMfaHandler);

export default router;
