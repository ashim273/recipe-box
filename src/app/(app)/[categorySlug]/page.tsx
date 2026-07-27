import { notFound } from "next/navigation";
import Link from "next/link";
import { getRecipesByCategory } from "@/lib/actions/recipe-actions";
import { RecipeGrid } from "@/components/recipes/RecipeGrid";
import { EmptyState } from "@/components/recipes/EmptyState";
import { AddRecipeSheet } from "@/components/recipes/AddRecipeSheet";
import { accentForCategory } from "@/lib/categories";

const FAB_ACCENTS = {
  sage: "bg-sage text-sage-strong",
  rose: "bg-rose text-rose-strong",
  lavender: "bg-lavender text-lavender-strong",
  beige: "bg-beige text-beige-strong",
} as const;

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ categorySlug: string }>;
}) {
  const { categorySlug } = await params;
  const data = await getRecipesByCategory(categorySlug);
  if (!data) notFound();

  const { category, recipes } = data;
  const accent = FAB_ACCENTS[accentForCategory(category.slug)];

  return (
    <div className="relative">
      <h1 className="mb-5 font-heading text-2xl text-ink">{category.name}</h1>

      {recipes.length === 0 ? (
        <EmptyState categoryName={category.name} />
      ) : (
        <RecipeGrid recipes={recipes} categorySlug={category.slug} />
      )}

      <Link
        href="?add=1"
        scroll={false}
        className={`fixed bottom-6 right-6 flex h-14 w-14 items-center justify-center rounded-pill text-2xl shadow-card transition hover:brightness-95 ${accent}`}
        aria-label={`Add a ${category.name.toLowerCase()} recipe`}
      >
        +
      </Link>

      <AddRecipeSheet category={category} />
    </div>
  );
}
