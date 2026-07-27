"use client";

import { useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { RecipeForm } from "@/components/recipes/RecipeForm";
import type { RecipeFormInput } from "@/lib/types";

type Category = { id: string; slug: string; name: string; allowsLinkImport: boolean };

export function EditRecipeDialog({
  recipeId,
  category,
  initial,
}: {
  recipeId: string;
  category: Category;
  initial: Partial<RecipeFormInput>;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isOpen = searchParams.get("edit") === "1";
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  function close() {
    router.push(`/${category.slug}/${recipeId}`, { scroll: false });
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={close}
      onCancel={close}
      className="m-0 h-full max-h-full w-full max-w-full bg-transparent p-0 backdrop:bg-ink/30 sm:m-auto sm:h-fit sm:max-h-[85vh] sm:w-full sm:max-w-lg"
    >
      <div className="flex h-full max-h-[100dvh] w-full flex-col overflow-hidden rounded-t-card bg-surface sm:h-auto sm:max-h-[85vh] sm:rounded-card sm:border sm:border-border sm:shadow-card">
        <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-4">
          <h2 className="font-heading text-lg text-ink">Edit recipe</h2>
          <button
            type="button"
            onClick={close}
            className="rounded-control px-2 py-1 text-ink-muted hover:bg-border/60"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-5">
          <RecipeForm
            category={category}
            recipeId={recipeId}
            initial={initial}
            onCancel={close}
            onSaved={() => close()}
          />
        </div>
      </div>
    </dialog>
  );
}
