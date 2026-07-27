import { RecipeCard } from "@/components/recipes/RecipeCard";

type RecipeCardData = {
  id: string;
  title: string;
  imageUrl: string | null;
  servings: string | null;
  totalTimeMinutes: number | null;
};

export function RecipeGrid({
  recipes,
  categorySlug,
}: {
  recipes: RecipeCardData[];
  categorySlug: string;
}) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      {recipes.map((recipe) => (
        <RecipeCard key={recipe.id} recipe={recipe} categorySlug={categorySlug} />
      ))}
    </div>
  );
}
