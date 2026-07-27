import Link from "next/link";

export function EmptyState({ categoryName }: { categoryName: string }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-card border border-dashed border-border bg-surface/60 px-6 py-16 text-center">
      <span className="text-3xl">🍽️</span>
      <p className="font-heading text-lg text-ink">No {categoryName.toLowerCase()} recipes yet</p>
      <p className="max-w-xs text-sm text-ink-muted">
        Tap the + button to paste a link or write in your first recipe.
      </p>
      <Link
        href="?add=1"
        scroll={false}
        className="mt-2 rounded-control bg-sage px-4 py-2 text-sm font-medium text-sage-strong transition hover:brightness-95"
      >
        Add a recipe
      </Link>
    </div>
  );
}
