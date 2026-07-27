"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function getCategories() {
  return prisma.category.findMany({ orderBy: { sortOrder: "asc" } });
}

export async function getCategoryBySlug(slug: string) {
  return prisma.category.findUnique({ where: { slug } });
}

// For the Settings page — shows how many recipes are in each category so
// deleting a custom one isn't a surprise.
export async function getCategoriesWithRecipeCounts() {
  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { recipes: true } } },
  });
  return categories.map((c) => ({ ...c, recipeCount: c._count.recipes }));
}

// From the "Add a category" form on the Settings page. New categories
// always behave like Baking/Dishes (allowsLinkImport: true) — Mocktails'
// manual-only, per-component-link behavior is a one-off seeded exception,
// not something the user needs to configure per category.
export async function createCategory(name: string) {
  const trimmed = name.trim();
  if (!trimmed) return { success: false as const, error: "Please enter a name" };

  // Turn "My Sauces!" into "my-sauces" — a stable identifier for routing,
  // independent of the display name (which could be renamed later).
  const slug = trimmed
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  if (!slug) return { success: false as const, error: "Please enter a name" };

  const existing = await prisma.category.count();

  try {
    await prisma.category.create({
      data: {
        name: trimmed,
        slug,
        allowsLinkImport: true,
        isDefault: false,
        sortOrder: existing,
      },
    });
  } catch {
    // Prisma throws when the unique `slug` constraint is hit.
    return { success: false as const, error: "A category with that name already exists" };
  }

  revalidatePath("/", "layout");
  return { success: true as const };
}

export async function deleteCategory(id: string) {
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) return { success: false as const, error: "Category not found" };
  if (category.isDefault) {
    return { success: false as const, error: "Baking, Mocktails, and Dishes can't be deleted" };
  }

  // onDelete: Cascade on Recipe.categoryId (and everything nested under it)
  // handles removing the category's recipes at the DB level.
  await prisma.category.delete({ where: { id } });

  revalidatePath("/", "layout");
  return { success: true as const };
}
