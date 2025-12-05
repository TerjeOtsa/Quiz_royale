// src/config/jwt.ts

import jwt, { SignOptions, Secret } from "jsonwebtoken";

export interface JwtPayload {
  userId: string;
}

// Ensure the secret and expiresIn are typed correctly for jsonwebtoken
const JWT_SECRET: Secret =
  process.env.JWT_SECRET || "super-dev-secret-change-me";

const JWT_EXPIRES_IN: SignOptions["expiresIn"] =
  process.env.JWT_EXPIRES_IN || "7d";

export function signAccessToken(userId: string): string {
  const payload: JwtPayload = { userId };
  const options: SignOptions = { expiresIn: JWT_EXPIRES_IN };
  return jwt.sign(payload, JWT_SECRET, options);
}

export function verifyAccessToken(token: string): JwtPayload {
  // jwt.verify can return a string (for non-JSON payloads) or an object.
  // We validate that the decoded value is an object with a string userId.
  const decoded = jwt.verify(token, JWT_SECRET) as unknown;

  if (typeof decoded !== "object" || decoded === null) {
    throw new Error("Invalid token payload");
  }

  const maybePayload = decoded as Record<string, unknown>;
  if (typeof maybePayload.userId !== "string") {
    throw new Error("Invalid token payload");
  }

  return { userId: maybePayload.userId };
}
