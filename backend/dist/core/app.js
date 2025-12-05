"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApp = createApp;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const prisma_1 = require("../db/prisma");
function createApp() {
    const app = (0, express_1.default)();
    app.use((0, cors_1.default)());
    app.use(express_1.default.json());
    app.get("/", (req, res) => {
        res.send("Quiz Royale backend is running 🚀");
    });
    app.get("/db-health", async (req, res) => {
        try {
            await prisma_1.prisma.$queryRaw `SELECT 1`;
            res.json({ status: "ok" });
        }
        catch (err) {
            console.error("DB health check error:", err);
            res.status(500).json({ status: "error", message: "Database not reachable" });
        }
    });
    return app;
}
