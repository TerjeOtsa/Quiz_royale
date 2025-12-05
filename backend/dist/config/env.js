"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PORT = void 0;
// src/config/env.ts
exports.PORT = process.env.PORT ? Number(process.env.PORT) : 4000;
