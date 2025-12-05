"use strict";
// src/modules/auth/authController.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = register;
exports.login = login;
exports.createGuest = createGuest;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma_1 = require("../../db/prisma");
const jwt_1 = require("../../config/jwt");
const SALT_ROUNDS = 10;
function toAuthUserDTO(user) {
    return {
        id: user.id,
        email: user.email,
        username: user.username,
        displayName: user.displayName,
        isGuest: user.passwordHash === null,
    };
}
// POST /auth/register
async function register(req, res) {
    try {
        const { email, username, password, displayName } = req.body;
        if (!email || !username || !password) {
            return res.status(400).json({
                error: "email, username and password are required",
            });
        }
        const existing = await prisma_1.prisma.user.findFirst({
            where: {
                OR: [{ email }, { username }],
            },
        });
        if (existing) {
            return res.status(409).json({
                error: "Email or username already in use",
            });
        }
        const passwordHash = await bcryptjs_1.default.hash(password, SALT_ROUNDS);
        const user = await prisma_1.prisma.user.create({
            data: {
                email,
                username,
                displayName: displayName ?? username,
                passwordHash,
            },
        });
        const token = (0, jwt_1.signAccessToken)(user.id);
        const response = {
            token,
            user: toAuthUserDTO(user),
        };
        return res.status(201).json(response);
    }
    catch (err) {
        console.error("Register error:", err);
        return res.status(500).json({ error: "Internal server error" });
    }
}
// POST /auth/login
async function login(req, res) {
    try {
        const { emailOrUsername, password } = req.body;
        if (!emailOrUsername || !password) {
            return res.status(400).json({
                error: "emailOrUsername and password are required",
            });
        }
        const user = await prisma_1.prisma.user.findFirst({
            where: {
                OR: [{ email: emailOrUsername }, { username: emailOrUsername }],
            },
        });
        if (!user || !user.passwordHash) {
            return res.status(401).json({ error: "Invalid credentials" });
        }
        const valid = await bcryptjs_1.default.compare(password, user.passwordHash);
        if (!valid) {
            return res.status(401).json({ error: "Invalid credentials" });
        }
        const token = (0, jwt_1.signAccessToken)(user.id);
        const response = {
            token,
            user: toAuthUserDTO(user),
        };
        return res.json(response);
    }
    catch (err) {
        console.error("Login error:", err);
        return res.status(500).json({ error: "Internal server error" });
    }
}
// POST /auth/guest
async function createGuest(req, res) {
    try {
        // Simple random guest username
        const guestName = `guest_${Math.random().toString(36).substring(2, 8)}`;
        const user = await prisma_1.prisma.user.create({
            data: {
                email: null,
                username: null, // we can later allow guests to promote to full accounts
                displayName: guestName,
                passwordHash: null,
            },
        });
        const token = (0, jwt_1.signAccessToken)(user.id);
        const response = {
            token,
            user: toAuthUserDTO(user),
        };
        return res.status(201).json(response);
    }
    catch (err) {
        console.error("Create guest error:", err);
        return res.status(500).json({ error: "Internal server error" });
    }
}
