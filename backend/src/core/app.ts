// src/core/app.ts

import express, { Request, Response } from "express";
import cors from "cors";
import { prisma } from "../db/prisma";
import { authRouter } from "../modules/auth/authRoutes";

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  // Health routes
  app.get("/", (req: Request, res: Response) => {
    res.send("Quiz Royale backend is running 🚀");
  });

  app.get("/health", (req: Request, res: Response) => {
    res.json({ status: "ok", uptime: process.uptime() });
  });

  app.get("/db-health", async (req: Request, res: Response) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      res.json({ status: "ok" });
    } catch (err) {
      console.error("DB health check error:", err);
      res.status(500).json({
        status: "error",
        message: "Database not reachable",
      });
    }
  });

  // Auth routes
  app.use("/auth", authRouter);

  return app;
}
