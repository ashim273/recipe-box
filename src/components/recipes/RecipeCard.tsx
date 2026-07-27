import Link from "next/link";
import Image from "next/image";
import { accentForCategory } from "@/lib/categories";

const PLACEHOLDER_CLASSES = {
  sage: "from-sage/60 to-sage/20",
  rose: "from-rose/60 to-rose/20",
  lavender: "from-lavender/60 to-lavender/20",
  beige: "from-beige/60 to-beige/20",
} as const;

type RecipeCardData = {
  id: string;
  title: string;
  imageUrl: string | null;
  servings: string | null;
  totalTimeMinutes: number | null;
};

export function RecipeCard({
  recipe,
  categorySlug,
}: {
  recipe: RecipeCardData;
  categorySlug: string;
}) {
  const gradient = PLACEHOLDER_CLASSES[accentForCategory(categorySlug)];

  return (
    <Link
      href={`/${categorySlug}/${recipe.id}`}
      className="group flex flex-col overflow-hidden rounded-card border border-border bg-surface shadow-card transition-transform hover:-translate-y-0.5"
    >
      <div className={`relative aspect-[4/3] w-full bg-gradient-to-br ${gradient}`}>
        {recipe.imageUrl && (
          <Image
            src={recipe.imageUrl}
            alt=""
            fill
            sizes="(max-width: 640px) 50vw, 320px"
            className="object-cover"
            unoptimized
          />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <h3 className="font-heading text-base font-medium leading-snug text-ink">{recipe.title}</h3>
        {(recipe.servings || recipe.totalTimeMinutes) && (
          <div className="mt-auto flex flex-wrap gap-1.5 pt-1">
            {recipe.servings && (
              <span className="rounded-pill bg-border/60 px-2 py-0.5 text-xs text-ink-muted">
                {recipe.servings}
              </span>
            )}
            {recipe.totalTimeMinutes && (
              <span className="rounded-pill bg-border/60 px-2 py-0.5 text-xs text-ink-muted">
                {recipe.totalTimeMinutes} min
              </span>
            )}
          </div>
        )}
      </div>
    </Link>
  );
}
