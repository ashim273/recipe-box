"use client";

import { useState, useTransition } from "react";
import { createRecipe, updateRecipe } from "@/lib/actions/recipe-actions";
import { IngredientSectionEditor, blankSection } from "@/components/recipes/IngredientSectionEditor";
import { StepsEditor, blankStep } from "@/components/recipes/StepsEditor";
import type { RecipeFormInput, SectionInput, StepInput } from "@/lib/types";

type Category = { id: string; slug: string; name: string; allowsLinkImport: boolean };

export function RecipeForm({
  category,
  recipeId,
  initial,
  onSaved,
  onCancel,
}: {
  category: Category;
  recipeId?: string;
  initial?: Partial<RecipeFormInput>;
  // Called once the save succeeds, with the new recipe's id on create (so
  // the caller can navigate to it) or no argument on edit (so the caller
  // just closes/refreshes). The form itself never navigates — letting two
  // places redirect after the same save is what caused the sheet to fight
  // itself over the URL.
  onSaved: (newRecipeId?: string) => void;
  onCancel: () => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState(initial?.title ?? "");
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? "");
  const [servings, setServings] = useState(initial?.servings ?? "");
  const [prepTimeMinutes, setPrepTimeMinutes] = useState(initial?.prepTimeMinutes?.toString() ?? "");
  const [cookTimeMinutes, setCookTimeMinutes] = useState(initial?.cookTimeMinutes?.toString() ?? "");
  const [totalTimeMinutes, setTotalTimeMinutes] = useState(initial?.totalTimeMinutes?.toString() ?? "");
  const [sourceUrl] = useState(initial?.sourceUrl ?? null);
  const [sections, setSections] = useState<SectionInput[]>(initial?.sections ?? [blankSection()]);
  const [steps, setSteps] = useState<StepInput[]>(initial?.steps ?? [blankStep()]);

  const sectionMode: "component" | "section" = category.allowsLinkImport ? "section" : "component";

  function toMinutes(value: string): number | null {
    const parsed = Number(value);
    return value.trim() !== "" && Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : null;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError("Please give the recipe a title");
      return;
    }
    setError(null);

    const input: RecipeFormInput = {
      categoryId: category.id,
      title: title.trim(),
      imageUrl: imageUrl.trim() || null,
      servings: servings.trim() || null,
      prepTimeMinutes: toMinutes(prepTimeMinutes),
      cookTimeMinutes: toMinutes(cookTimeMinutes),
      totalTimeMinutes: toMinutes(totalTimeMinutes),
      sourceUrl,
      sections: sections
        .map((section) => ({ ...section, ingredients: section.ingredients.filter((i) => i.name.trim() !== "") }))
        .filter((section) => section.ingredients.length > 0),
      steps: steps.filter((s) => s.text.trim() !== ""),
    };

    startTransition(async () => {
      const result = recipeId ? await updateRecipe(recipeId, input) : await createRecipe(input);
      if (!result.success) {
        setError("error" in result ? result.error : "Something went wrong — please try again");
        return;
      }
      onSaved("id" in result ? result.id : undefined);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {error && (
        <p className="rounded-control bg-rose/30 px-3 py-2 text-sm text-rose-strong">{error}</p>
      )}

      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-medium text-ink-muted">Title</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Brown Butter Chocolate Chip Cookies"
          className="rounded-control border border-border bg-surface px-3 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-sage"
          autoFocus
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-medium text-ink-muted">Image URL (optional)</label>
        <input
          type="url"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="https://…"
          className="rounded-control border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sage"
        />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-ink-muted">Servings</label>
          <input
            type="text"
            value={servings}
            onChange={(e) => setServings(e.target.value)}
            placeholder="12 cookies"
            className="rounded-control border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sage"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-ink-muted">Prep (min)</label>
          <input
            type="number"
            min={0}
            value={prepTimeMinutes}
            onChange={(e) => setPrepTimeMinutes(e.target.value)}
            className="rounded-control border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sage"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-ink-muted">Cook (min)</label>
          <input
            type="number"
            min={0}
            value={cookTimeMinutes}
            onChange={(e) => setCookTimeMinutes(e.target.value)}
            className="rounded-control border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sage"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-ink-muted">Total (min)</label>
          <input
            type="number"
            min={0}
            value={totalTimeMinutes}
            onChange={(e) => setTotalTimeMinutes(e.target.value)}
            className="rounded-control border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sage"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-medium text-ink-muted">
          {category.allowsLinkImport ? "Ingredients" : "Components"}
        </label>
        <IngredientSectionEditor sections={sections} onChange={setSections} mode={sectionMode} />
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-medium text-ink-muted">Steps</label>
        <StepsEditor steps={steps} onChange={setSteps} />
      </div>

      <div className="flex justify-end gap-2 border-t border-border pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-control px-4 py-2 text-sm font-medium text-ink-muted hover:bg-border/60"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isPending}
          className="rounded-control bg-sage px-5 py-2 text-sm font-medium text-sage-strong transition hover:brightness-95 disabled:opacity-60"
        >
          {isPending ? "Saving…" : recipeId ? "Save changes" : "Add recipe"}
        </button>
      </div>
    </form>
  );
}
