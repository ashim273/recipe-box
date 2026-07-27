// One-off script (not part of the running app) — run manually via
// `npm run db:seed` after the first migration, both locally and once
// against the production Turso database before first deploy.
//
// Run directly via tsx (not through Next.js), so .env.local isn't
// auto-loaded the way it is in `next dev`/`next build` — the db:seed script
// passes `--env-file=.env.local` to tsx instead. (A top-level `dotenv`
// config() call here wouldn't run in time anyway: ESM hoists the
// `@/lib/prisma` import above any other statement in this file, and that
// module reads process.env.TURSO_DATABASE_URL as soon as it's imported.)
import { prisma } from "@/lib/prisma";
import { DEFAULT_CATEGORIES } from "@/lib/categories";

async function main() {
  for (const [index, category] of DEFAULT_CATEGORIES.entries()) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: {
        name: category.name,
        slug: category.slug,
        allowsLinkImport: category.allowsLinkImport,
        isDefault: true,
        sortOrder: index,
      },
    });
  }
  console.log("Seeded default categories: baking, mocktails, dishes");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
