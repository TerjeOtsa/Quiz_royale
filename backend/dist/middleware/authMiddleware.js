"use strict";
// src/middleware/authMiddleware.ts
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = authMiddleware;
const jwt_1 = require("../config/jwt");
function authMiddleware(req, res, next) {
    const authHeader = req.headers["authorization"];
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Missing or invalid Authorization header" });
    }
    const token = authHeader.substring("Bearer ".length).trim();
    try {
        const payload = (0, jwt_1.verifyAccessToken)(token);
        req.userId = payload.userId;
        next();
    }
    catch (err) {
        console.error("JWT verify error:", err);
        return res.status(401).json({ error: "Invalid or expired token" });
    }
}
