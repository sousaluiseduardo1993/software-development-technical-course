import { Router } from "express";
import { login, profile, register } from "../controllers/authController.js";
import { requireAuth } from "../middlewares/authMiddleware.js";
import { authRateLimiter } from "../middlewares/rateLimitMiddleware.js";

const router = Router();

router.post("/register", authRateLimiter, register);
router.post("/login", authRateLimiter, login);
router.get("/profile", requireAuth, profile);

export default router;
