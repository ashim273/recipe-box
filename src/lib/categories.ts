// Plain constants — kept in their own file (rather than inside
// category-actions.ts) because that file is a "use server" module, which
// only allows exporting async functions. A plain array/object export would
// break the build there.

// Seeded once via prisma/seed.ts. allowsLinkImport is false only for
// Mocktails — see the Category model comment in schema.prisma for why.
export const DEFAULT_CATEGORIES = [
  { name: "Baking", slug: "baking", allowsLinkImport: true },
  { name: "Mocktails", slug: "mocktails", allowsLinkImport: false },
  { name: "Dishes", slug: "dishes", allowsLinkImport: true },
] as const;

// Pastel accent per category, keyed by slug — anything not listed (i.e. a
// custom category added later from Settings) falls back to "beige".
export const CATEGORY_ACCENTS: Record<string, "sage" | "lavender" | "rose" | "beige"> = {
  baking: "sage",
  mocktails: "lavender",
  dishes: "rose",
};

export function accentForCategory(slug: string) {
  return CATEGORY_ACCENTS[slug] ?? "beige";
}
