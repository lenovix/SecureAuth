import { Router } from "express";
import { getProfileHandler } from "../controllers/user.controller";
import { authenticateToken } from "../middlewares/auth.middleware";

const router = Router();

router.get("/profile", authenticateToken, getProfileHandler);

export default router;
