// src/modules/auth/authRoutes.ts

import { Router, Response } from "express";
import { register, login, createGuest } from "./authController";
import {
  authMiddleware,
  AuthenticatedRequest,
} from "../../middleware/authMiddleware";
import { prisma } from "../../db/prisma";

const router = Router();

// Public routes
router.post("/register", register);
router.post("/login", login);
router.post("/guest", createGuest);

// Protected route: GET /auth/me
router.get(
  "/me",
  authMiddleware,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      if (!req.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const user = await prisma.user.findUnique({
        where: { id: req.userId },
      });

      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const safeUser = {
        id: user.id,
        email: user.email,
        username: user.username,
        displayName: user.displayName,
        isGuest: user.passwordHash === null,
      };

      return res.json({ user: safeUser });
    } catch (err) {
      console.error("GET /auth/me error:", err);
      return res.status(500).json({ error: "Internal server error" });
    }
  }
);

export const authRouter = router;
