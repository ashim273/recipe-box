"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteRecipe } from "@/lib/actions/recipe-actions";

export function DeleteRecipeButton({ recipeId, categorySlug }: { recipeId: string; categorySlug: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [isPending, startTransition] = useTransition();

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="rounded-control px-3 py-1.5 text-sm font-medium text-ink-muted hover:bg-rose/30 hover:text-rose-strong"
      >
        Delete
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="text-ink-muted">Delete this recipe?</span>
      <button
        type="button"
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            await deleteRecipe(recipeId);
            router.push(`/${categorySlug}`);
          })
        }
        className="rounded-control bg-rose px-3 py-1.5 font-medium text-rose-strong hover:brightness-95 disabled:opacity-60"
      >
        {isPending ? "Deleting…" : "Yes, delete"}
      </button>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        className="rounded-control px-3 py-1.5 font-medium text-ink-muted hover:bg-border/60"
      >
        Cancel
      </button>
    </div>
  );
}
