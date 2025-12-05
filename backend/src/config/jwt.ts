// src/config/jwt.ts

import jwt, { SignOptions, Secret } from "jsonwebtoken";

export interface JwtPayload {
  userId: string;
}

// Ensure the secret and expiresIn are typed correctly for jsonwebtoken
const JWT_SECRET: Secret = process.env.JWT_SECRET || "super-dev-secret-change-me";

// Leave expiresIn un-annotated (inferred as string) and cast when used to avoid
// type mismatches coming from the jsonwebtoken types (some versions use a
// non-primitive `StringValue` type). This keeps the runtime value simple
// (env var or "7d") while eliminating the TS2322 assignment error.
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

export function signAccessToken(userId: string): string {
  const payload: JwtPayload = { userId };
  // Cast here to the SignOptions type so TypeScript accepts the string value
  // (jsonwebtoken types may use a `StringValue` alias that the plain `string`
  // type is not directly assignable to). The cast is safe because jsonwebtoken
  // accepts string values like "7d" for expiresIn at runtime.
  const options: SignOptions = { expiresIn: JWT_EXPIRES_IN as unknown as SignOptions["expiresIn"] };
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
