"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// src/db/testConnection.ts
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function main() {
    try {
        await prisma.$connect();
        const count = await prisma.user.count();
        console.log("Connected, users count:", count);
    }
    catch (err) {
        console.error("DB connection error:", err);
    }
    finally {
        await prisma.$disconnect();
    }
}
main();
