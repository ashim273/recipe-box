"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createCategory, deleteCategory } from "@/lib/actions/category-actions";
import { accentForCategory } from "@/lib/categories";

const DOT_CLASSES = {
  sage: "bg-sage-strong",
  rose: "bg-rose-strong",
  lavender: "bg-lavender-strong",
  beige: "bg-beige-strong",
} as const;

type CategoryRow = { id: string; name: string; slug: string; isDefault: boolean; recipeCount: number };

export function CategoryManager({ categories }: { categories: CategoryRow[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await createCategory(name);
      if (!result.success) {
        setError(result.error);
        return;
      }
      setName("");
      router.refresh();
    });
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      await deleteCategory(id);
      setConfirmingId(null);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        {categories.map((category) => (
          <div
            key={category.id}
            className="flex items-center justify-between rounded-card border border-border bg-surface px-4 py-3"
          >
            <div className="flex items-center gap-2.5">
              <span className={`h-2.5 w-2.5 rounded-full ${DOT_CLASSES[accentForCategory(category.slug)]}`} />
              <span className="font-medium text-ink">{category.name}</span>
              <span className="text-xs text-ink-muted">
                {category.recipeCount} recipe{category.recipeCount === 1 ? "" : "s"}
              </span>
            </div>

            {category.isDefault ? (
              <span className="text-xs text-ink-muted" title="Built-in categories can't be deleted">
                🔒
              </span>
            ) : confirmingId === category.id ? (
              <div className="flex items-center gap-2 text-xs">
                <span className="text-ink-muted">Delete, and its {category.recipeCount} recipes?</span>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleDelete(category.id)}
                  className="rounded-control bg-rose px-2.5 py-1 font-medium text-rose-strong hover:brightness-95"
                >
                  Yes, delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingId(null)}
                  className="rounded-control px-2.5 py-1 font-medium text-ink-muted hover:bg-border/60"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingId(category.id)}
                className="rounded-control px-2.5 py-1 text-xs font-medium text-ink-muted hover:bg-rose/30 hover:text-rose-strong"
              >
                Delete
              </button>
            )}
          </div>
        ))}
      </div>

      <form onSubmit={handleAdd} className="flex flex-col gap-2 rounded-card border border-dashed border-border p-4">
        <label className="text-xs font-medium text-ink-muted">Add a category</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Sauces"
            className="flex-1 rounded-control border border-border bg-cream px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sage"
          />
          <button
            type="submit"
            disabled={isPending}
            className="rounded-control bg-sage px-4 py-2 text-sm font-medium text-sage-strong hover:brightness-95 disabled:opacity-60"
          >
            Add
          </button>
        </div>
        {error && <p className="text-sm text-rose-strong">{error}</p>}
        <p className="text-xs text-ink-muted">
          New categories work like Baking and Dishes — you can paste a link or write your own recipe.
        </p>
      </form>
    </div>
  );
}
