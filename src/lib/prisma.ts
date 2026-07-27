import { PrismaClient } from "@/generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";

// Next.js hot-reloads server code in dev, which would otherwise create a
// fresh PrismaClient on every file save. Stashing it on `globalThis` makes
// dev reuse the same client instead of leaking connections.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

// TURSO_DATABASE_URL is "file:./prisma/dev.db" locally (no auth token needed
// — @libsql/client treats a file: URL as a plain local SQLite file) and
// "libsql://<db>-<org>.turso.io" in production, where TURSO_AUTH_TOKEN is
// also required. Same adapter code path both places.
const adapter = new PrismaLibSql({
  url: process.env.TURSO_DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
