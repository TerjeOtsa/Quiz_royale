"use strict";
// src/config/jwt.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.signAccessToken = signAccessToken;
exports.verifyAccessToken = verifyAccessToken;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
// Ensure the secret and expiresIn are typed correctly for jsonwebtoken
const JWT_SECRET = process.env.JWT_SECRET || "super-dev-secret-change-me";
// Leave expiresIn un-annotated (inferred as string) and cast when used to avoid
// type mismatches coming from the jsonwebtoken types (some versions use a
// non-primitive `StringValue` type). This keeps the runtime value simple
// (env var or "7d") while eliminating the TS2322 assignment error.
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";
function signAccessToken(userId) {
    const payload = { userId };
    // Cast here to the SignOptions type so TypeScript accepts the string value
    // (jsonwebtoken types may use a `StringValue` alias that the plain `string`
    // type is not directly assignable to). The cast is safe because jsonwebtoken
    // accepts string values like "7d" for expiresIn at runtime.
    const options = { expiresIn: JWT_EXPIRES_IN };
    return jsonwebtoken_1.default.sign(payload, JWT_SECRET, options);
}
function verifyAccessToken(token) {
    // jwt.verify can return a string (for non-JSON payloads) or an object.
    // We validate that the decoded value is an object with a string userId.
    const decoded = jsonwebtoken_1.default.verify(token, JWT_SECRET);
    if (typeof decoded !== "object" || decoded === null) {
        throw new Error("Invalid token payload");
    }
    const maybePayload = decoded;
    if (typeof maybePayload.userId !== "string") {
        throw new Error("Invalid token payload");
    }
    return { userId: maybePayload.userId };
}
