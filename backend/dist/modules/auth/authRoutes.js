"use strict";
// src/modules/auth/authRoutes.ts
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRouter = void 0;
const express_1 = require("express");
const authController_1 = require("./authController");
const authMiddleware_1 = require("../../middleware/authMiddleware");
const prisma_1 = require("../../db/prisma");
const router = (0, express_1.Router)();
// Public routes
router.post("/register", authController_1.register);
router.post("/login", authController_1.login);
router.post("/guest", authController_1.createGuest);
// Protected route: GET /auth/me
router.get("/me", authMiddleware_1.authMiddleware, async (req, res) => {
    try {
        if (!req.userId) {
            return res.status(401).json({ error: "Not authenticated" });
        }
        const user = await prisma_1.prisma.user.findUnique({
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
    }
    catch (err) {
        console.error("GET /auth/me error:", err);
        return res.status(500).json({ error: "Internal server error" });
    }
});
exports.authRouter = router;
