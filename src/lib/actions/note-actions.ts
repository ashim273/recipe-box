"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

// Exactly one of ingredientId/stepId must be set — enforced here rather
// than via a DB CHECK constraint (not worth the portability complexity
// across Prisma+libSQL for a personal app). The unique index on each column
// (see Note in schema.prisma) means there's at most one note per item, so
// this is a true upsert keyed on whichever anchor was given.
export async function upsertNote(
  anchor: { ingredientId: string; recipeId: string } | { stepId: string; recipeId: string },
  body: string
) {
  const trimmed = body.trim();
  if (!trimmed) return { success: false as const, error: "Note can't be empty" };

  if ("ingredientId" in anchor) {
    await prisma.note.upsert({
      where: { ingredientId: anchor.ingredientId },
      update: { body: trimmed },
      create: { recipeId: anchor.recipeId, ingredientId: anchor.ingredientId, body: trimmed },
    });
  } else {
    await prisma.note.upsert({
      where: { stepId: anchor.stepId },
      update: { body: trimmed },
      create: { recipeId: anchor.recipeId, stepId: anchor.stepId, body: trimmed },
    });
  }

  revalidatePath(`/`, "layout");
  return { success: true as const };
}

export async function deleteNote(id: string) {
  await prisma.note.delete({ where: { id } }).catch(() => null);
  revalidatePath(`/`, "layout");
  return { success: true as const };
}
