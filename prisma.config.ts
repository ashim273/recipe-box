// Config for the `prisma` CLI itself (migrate, generate, studio, ...) — not
// used by the running app, which reads TURSO_DATABASE_URL directly via
// src/lib/prisma.ts. Next.js loads .env.local automatically, but the
// Prisma CLI doesn't, hence the explicit dotenv call below.
import { config } from "dotenv";
import { defineConfig, env } from "prisma/config";

config({ path: ".env.local" });

// `datasource.url` is only read by `migrate`/`introspect` — `prisma generate`
// (run via postinstall on every `npm install`, including Vercel's build,
// before any env vars might be configured yet) doesn't need a live
// datasource at all. `env()` throws synchronously if the named variable is
// missing, so calling it unconditionally here would break `generate` too;
// only include the datasource block when the variable actually exists.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  ...(process.env.TURSO_DATABASE_URL ? { datasource: { url: env("TURSO_DATABASE_URL") } } : {}),
});
