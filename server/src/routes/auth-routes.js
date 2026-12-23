import { Router } from "express";
import { login, logout, me, register, verifyEmail } from "../controllers/auth-controller.js";
import { requireAuth } from "../middleware/require-auth.js";

const router = Router();
router.post("/register", register);
router.post("/login", login);
router.post("/logout", requireAuth, logout);
router.get("/me", requireAuth, me);
router.post("/verify-email", verifyEmail);
export default router;
