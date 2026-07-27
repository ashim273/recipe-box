"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { parseRecipeFromUrl as parseRecipeFromUrlImpl } from "@/lib/recipe-parser";
import type { RecipeFormInput } from "@/lib/types";

// Thin server-action wrapper: recipe-parser.ts itself can't carry the
// top-level "use server" directive because it also exports several
// non-async helper functions, which that directive forbids.
export async function parseRecipeFromUrl(url: string) {
  return parseRecipeFromUrlImpl(url);
}

export async function getRecipesByCategory(categorySlug: string) {
  const category = await prisma.category.findUnique({ where: { slug: categorySlug } });
  if (!category) return null;

  const recipes = await prisma.recipe.findMany({
    where: { categoryId: category.id },
    orderBy: { createdAt: "desc" },
    select: { id: true, title: true, imageUrl: true, servings: true, totalTimeMinutes: true },
  });

  return { category, recipes };
}

export async function getRecipe(id: string) {
  return prisma.recipe.findUnique({
    where: { id },
    include: {
      category: true,
      sections: {
        orderBy: { sortOrder: "asc" },
        include: { ingredients: { orderBy: { sortOrder: "asc" }, include: { note: true } } },
      },
      steps: { orderBy: { sortOrder: "asc" }, include: { note: true } },
    },
  });
}

export async function createRecipe(input: RecipeFormInput) {
  const recipe = await prisma.recipe.create({
    data: {
      categoryId: input.categoryId,
      title: input.title,
      imageUrl: input.imageUrl,
      servings: input.servings,
      prepTimeMinutes: input.prepTimeMinutes,
      cookTimeMinutes: input.cookTimeMinutes,
      totalTimeMinutes: input.totalTimeMinutes,
      sourceUrl: input.sourceUrl,
      sections: {
        create: input.sections.map((section, sectionIndex) => ({
          name: section.name,
          sourceUrl: section.sourceUrl,
          sortOrder: sectionIndex,
          ingredients: {
            create: section.ingredients.map((ingredient, ingredientIndex) => ({
              quantity: ingredient.quantity,
              unit: ingredient.unit,
              name: ingredient.name,
              originalQuantity: ingredient.originalQuantity ?? null,
              originalUnit: ingredient.originalUnit ?? null,
              originalName: ingredient.originalName ?? null,
              sortOrder: ingredientIndex,
            })),
          },
        })),
      },
      steps: {
        create: input.steps.map((step, stepIndex) => ({ text: step.text, sortOrder: stepIndex })),
      },
    },
  });

  revalidatePath("/", "layout");
  return { success: true as const, id: recipe.id };
}

// Preserves existing ingredient/step ids (and therefore any Notes attached
// to them) for rows the user didn't add or remove — rather than naively
// deleting and recreating every section/ingredient/step on every save,
// which would silently orphan/cascade-delete anchored notes on edit.
export async function updateRecipe(id: string, input: RecipeFormInput) {
  const existing = await prisma.recipe.findUnique({ where: { id }, select: { id: true } });
  if (!existing) return { success: false as const, error: "Recipe not found" };

  const keepSectionIds = input.sections.map((s) => s.id).filter((v): v is string => v !== null);
  const keepStepIds = input.steps.map((s) => s.id).filter((v): v is string => v !== null);

  await prisma.$transaction(async (tx) => {
    // Cascades to that section's ingredients (and their notes) at the DB level.
    await tx.ingredientSection.deleteMany({ where: { recipeId: id, id: { notIn: keepSectionIds } } });
    await tx.step.deleteMany({ where: { recipeId: id, id: { notIn: keepStepIds } } });

    await tx.recipe.update({
      where: { id },
      data: {
        title: input.title,
        imageUrl: input.imageUrl,
        servings: input.servings,
        prepTimeMinutes: input.prepTimeMinutes,
        cookTimeMinutes: input.cookTimeMinutes,
        totalTimeMinutes: input.totalTimeMinutes,
        sourceUrl: input.sourceUrl,
      },
    });

    for (const [sectionIndex, section] of input.sections.entries()) {
      const sectionId = section.id
        ? (
            await tx.ingredientSection.update({
              where: { id: section.id },
              data: { name: section.name, sourceUrl: section.sourceUrl, sortOrder: sectionIndex },
            })
          ).id
        : (
            await tx.ingredientSection.create({
              data: { recipeId: id, name: section.name, sourceUrl: section.sourceUrl, sortOrder: sectionIndex },
            })
          ).id;

      const keepIngredientIds = section.ingredients.map((i) => i.id).filter((v): v is string => v !== null);
      await tx.ingredient.deleteMany({ where: { sectionId, id: { notIn: keepIngredientIds } } });

      for (const [ingredientIndex, ingredient] of section.ingredients.entries()) {
        const data = {
          quantity: ingredient.quantity,
          unit: ingredient.unit,
          name: ingredient.name,
          sortOrder: ingredientIndex,
        };
        if (ingredient.id) {
          await tx.ingredient.update({ where: { id: ingredient.id }, data });
        } else {
          await tx.ingredient.create({
            data: {
              ...data,
              sectionId,
              originalQuantity: ingredient.originalQuantity ?? null,
              originalUnit: ingredient.originalUnit ?? null,
              originalName: ingredient.originalName ?? null,
            },
          });
        }
      }
    }

    for (const [stepIndex, step] of input.steps.entries()) {
      if (step.id) {
        await tx.step.update({ where: { id: step.id }, data: { text: step.text, sortOrder: stepIndex } });
      } else {
        await tx.step.create({ data: { recipeId: id, text: step.text, sortOrder: stepIndex } });
      }
    }
  });

  revalidatePath("/", "layout");
  return { success: true as const };
}

export async function deleteRecipe(id: string) {
  const recipe = await prisma.recipe.findUnique({ where: { id }, select: { id: true } });
  if (!recipe) return { success: false as const, error: "Recipe not found" };

  await prisma.recipe.delete({ where: { id } });

  revalidatePath("/", "layout");
  return { success: true as const };
}
