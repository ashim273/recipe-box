import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getRecipe } from "@/lib/actions/recipe-actions";
import { NoteBubble } from "@/components/recipes/NoteBubble";
import { DeleteRecipeButton } from "@/components/recipes/DeleteRecipeButton";
import { EditRecipeDialog } from "@/components/recipes/EditRecipeDialog";
import type { RecipeFormInput } from "@/lib/types";

export default async function RecipeDetailPage({
  params,
}: {
  params: Promise<{ categorySlug: string; recipeId: string }>;
}) {
  const { categorySlug, recipeId } = await params;
  const recipe = await getRecipe(recipeId);
  if (!recipe || recipe.category.slug !== categorySlug) notFound();

  const category = recipe.category;
  const noun = category.allowsLinkImport ? "Section" : "Component";

  const initialFormValues: Partial<RecipeFormInput> = {
    title: recipe.title,
    imageUrl: recipe.imageUrl,
    servings: recipe.servings,
    prepTimeMinutes: recipe.prepTimeMinutes,
    cookTimeMinutes: recipe.cookTimeMinutes,
    totalTimeMinutes: recipe.totalTimeMinutes,
    sourceUrl: recipe.sourceUrl,
    sections: recipe.sections.map((section) => ({
      id: section.id,
      name: section.name,
      sourceUrl: section.sourceUrl,
      ingredients: section.ingredients.map((ingredient) => ({
        id: ingredient.id,
        quantity: ingredient.quantity,
        unit: ingredient.unit,
        name: ingredient.name,
        originalQuantity: ingredient.originalQuantity,
        originalUnit: ingredient.originalUnit,
        originalName: ingredient.originalName,
      })),
    })),
    steps: recipe.steps.map((step) => ({ id: step.id, text: step.text })),
  };

  return (
    <div className="mx-auto max-w-2xl">
      <Link href={`/${category.slug}`} className="mb-4 inline-block text-sm text-ink-muted hover:underline">
        ← {category.name}
      </Link>

      {recipe.imageUrl && (
        <div className="relative mb-5 aspect-[16/9] w-full overflow-hidden rounded-card">
          <Image src={recipe.imageUrl} alt="" fill priority className="object-cover" unoptimized />
        </div>
      )}

      <h1 className="font-heading text-2xl text-ink">{recipe.title}</h1>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        {recipe.servings && (
          <span className="rounded-pill bg-border/60 px-2.5 py-1 text-xs text-ink-muted">{recipe.servings}</span>
        )}
        {recipe.prepTimeMinutes && (
          <span className="rounded-pill bg-border/60 px-2.5 py-1 text-xs text-ink-muted">
            Prep {recipe.prepTimeMinutes} min
          </span>
        )}
        {recipe.cookTimeMinutes && (
          <span className="rounded-pill bg-border/60 px-2.5 py-1 text-xs text-ink-muted">
            Cook {recipe.cookTimeMinutes} min
          </span>
        )}
        {recipe.totalTimeMinutes && (
          <span className="rounded-pill bg-border/60 px-2.5 py-1 text-xs text-ink-muted">
            Total {recipe.totalTimeMinutes} min
          </span>
        )}
        {recipe.sourceUrl && (
          <a
            href={recipe.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-pill bg-border/60 px-2.5 py-1 text-xs text-ink-muted hover:underline"
          >
            Original recipe ↗
          </a>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between">
        <h2 className="font-heading text-lg text-ink">
          {category.allowsLinkImport ? "Ingredients" : "Components"}
        </h2>
        <Link href="?edit=1" scroll={false} className="text-sm font-medium text-sage-strong hover:underline">
          Edit
        </Link>
      </div>

      <div className="mt-3 flex flex-col gap-4">
        {recipe.sections.map((section) => (
          <div key={section.id}>
            {section.name && (
              <h3 className="mb-1.5 font-heading text-sm font-medium text-ink-muted">
                {noun}: {section.name}
              </h3>
            )}
            {section.sourceUrl && (
              <a
                href={section.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mb-1.5 inline-block text-xs text-lavender-strong hover:underline"
              >
                Source ↗
              </a>
            )}
            <ul className="flex flex-col gap-1">
              {section.ingredients.map((ingredient) => (
                <li key={ingredient.id} className="flex items-center gap-1.5 text-sm text-ink">
                  <span>
                    {[ingredient.quantity, ingredient.unit, ingredient.name].filter(Boolean).join(" ")}
                  </span>
                  <NoteBubble
                    anchor={{ ingredientId: ingredient.id, recipeId: recipe.id }}
                    existingNote={ingredient.note}
                  />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <h2 className="mt-6 mb-3 font-heading text-lg text-ink">Steps</h2>
      <ol className="flex flex-col gap-3">
        {recipe.steps.map((step, index) => (
          <li key={step.id} className="flex items-start gap-2 text-sm text-ink">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-pill bg-border/60 text-xs font-medium text-ink-muted">
              {index + 1}
            </span>
            <span className="flex-1">{step.text}</span>
            <NoteBubble anchor={{ stepId: step.id, recipeId: recipe.id }} existingNote={step.note} />
          </li>
        ))}
      </ol>

      <div className="mt-8 flex justify-end border-t border-border pt-4">
        <DeleteRecipeButton recipeId={recipe.id} categorySlug={category.slug} />
      </div>

      <EditRecipeDialog
        recipeId={recipe.id}
        category={category}
        initial={initialFormValues}
      />
    </div>
  );
}
