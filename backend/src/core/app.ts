import express from "express";
import cors from "cors";
import { prisma } from "../db/prisma";

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get("/", (req, res) => {
    res.send("Quiz Royale backend is running 🚀");
  });

  app.get("/db-health", async (req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      res.json({ status: "ok" });
    } catch (err) {
      console.error("DB health check error:", err);
      res.status(500).json({ status: "error", message: "Database not reachable" });
    }
  });

  return app;
}
