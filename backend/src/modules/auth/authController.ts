// src/modules/auth/authController.ts

import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../../db/prisma";
import { signAccessToken } from "../../config/jwt";
import { AuthResponse, AuthUserDTO } from "./authTypes";

const SALT_ROUNDS = 10;

function toAuthUserDTO(user: {
  id: string;
  email: string | null;
  username: string | null;
  displayName: string | null;
  passwordHash: string | null;
}): AuthUserDTO {
  return {
    id: user.id,
    email: user.email,
    username: user.username,
    displayName: user.displayName,
    isGuest: user.passwordHash === null,
  };
}

// POST /auth/register
export async function register(req: Request, res: Response) {
  try {
    const { email, username, password, displayName } = req.body as {
      email?: string;
      username?: string;
      password?: string;
      displayName?: string;
    };

    if (!email || !username || !password) {
      return res.status(400).json({
        error: "email, username and password are required",
      });
    }

    const existing = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { username }],
      },
    });

    if (existing) {
      return res.status(409).json({
        error: "Email or username already in use",
      });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    const user = await prisma.user.create({
      data: {
        email,
        username,
        displayName: displayName ?? username,
        passwordHash,
      },
    });

    const token = signAccessToken(user.id);

    const response: AuthResponse = {
      token,
      user: toAuthUserDTO(user),
    };

    return res.status(201).json(response);
  } catch (err) {
    console.error("Register error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}

// POST /auth/login
export async function login(req: Request, res: Response) {
  try {
    const { emailOrUsername, password } = req.body as {
      emailOrUsername?: string;
      password?: string;
    };

    if (!emailOrUsername || !password) {
      return res.status(400).json({
        error: "emailOrUsername and password are required",
      });
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: emailOrUsername }, { username: emailOrUsername }],
      },
    });

    if (!user || !user.passwordHash) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = signAccessToken(user.id);

    const response: AuthResponse = {
      token,
      user: toAuthUserDTO(user),
    };

    return res.json(response);
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}

// POST /auth/guest
export async function createGuest(req: Request, res: Response) {
  try {
    // Simple random guest username
    const guestName = `guest_${Math.random().toString(36).substring(2, 8)}`;

    const user = await prisma.user.create({
      data: {
        email: null,
        username: null, // we can later allow guests to promote to full accounts
        displayName: guestName,
        passwordHash: null,
      },
    });

    const token = signAccessToken(user.id);

    const response: AuthResponse = {
      token,
      user: toAuthUserDTO(user),
    };

    return res.status(201).json(response);
  } catch (err) {
    console.error("Create guest error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
