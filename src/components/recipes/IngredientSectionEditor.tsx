"use client";

import type { SectionInput, IngredientInput } from "@/lib/types";

function blankIngredient(): IngredientInput {
  return { id: null, quantity: null, unit: null, name: "" };
}

function blankSection(): SectionInput {
  return { id: null, name: null, sourceUrl: null, ingredients: [blankIngredient()] };
}

export { blankSection, blankIngredient };

// `mode: "component"` is the Mocktails presentation — sections are labeled
// "Component" and show the optional per-component source-link input (for
// "the garnish came from this blog post"). Every other category is
// `mode: "section"` — plain named ingredient groups, no link field.
export function IngredientSectionEditor({
  sections,
  onChange,
  mode,
}: {
  sections: SectionInput[];
  onChange: (sections: SectionInput[]) => void;
  mode: "component" | "section";
}) {
  const noun = mode === "component" ? "Component" : "Section";

  function updateSection(index: number, patch: Partial<SectionInput>) {
    onChange(sections.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  }

  function removeSection(index: number) {
    const next = sections.filter((_, i) => i !== index);
    onChange(next.length > 0 ? next : [blankSection()]);
  }

  function updateIngredient(sectionIndex: number, ingredientIndex: number, patch: Partial<IngredientInput>) {
    const section = sections[sectionIndex];
    const ingredients = section.ingredients.map((ing, i) => (i === ingredientIndex ? { ...ing, ...patch } : ing));
    updateSection(sectionIndex, { ingredients });
  }

  function resetIngredient(sectionIndex: number, ingredientIndex: number) {
    const ingredient = sections[sectionIndex].ingredients[ingredientIndex];
    updateIngredient(sectionIndex, ingredientIndex, {
      quantity: ingredient.originalQuantity ?? null,
      unit: ingredient.originalUnit ?? null,
      name: ingredient.originalName ?? ingredient.name,
    });
  }

  function addIngredient(sectionIndex: number) {
    const section = sections[sectionIndex];
    updateSection(sectionIndex, { ingredients: [...section.ingredients, blankIngredient()] });
  }

  function removeIngredient(sectionIndex: number, ingredientIndex: number) {
    const section = sections[sectionIndex];
    const next = section.ingredients.filter((_, i) => i !== ingredientIndex);
    updateSection(sectionIndex, { ingredients: next.length > 0 ? next : [blankIngredient()] });
  }

  return (
    <div className="flex flex-col gap-5">
      {sections.map((section, sectionIndex) => {
        const hasOriginal = (ing: IngredientInput) =>
          ing.originalQuantity !== undefined &&
          ing.originalQuantity !== null &&
          (ing.quantity !== ing.originalQuantity || ing.unit !== ing.originalUnit || ing.name !== ing.originalName);

        return (
          <div key={sectionIndex} className="rounded-card border border-border bg-surface p-4">
            <div className="mb-3 flex items-center gap-2">
              <input
                type="text"
                value={section.name ?? ""}
                onChange={(e) => updateSection(sectionIndex, { name: e.target.value || null })}
                placeholder={`${noun} name (optional)`}
                className="flex-1 rounded-control border border-border bg-cream px-3 py-1.5 text-sm font-medium text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 focus:ring-sage"
              />
              {sections.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeSection(sectionIndex)}
                  className="shrink-0 rounded-control px-2 py-1 text-xs text-ink-muted hover:bg-rose/30 hover:text-rose-strong"
                  aria-label={`Remove ${noun.toLowerCase()}`}
                >
                  ✕
                </button>
              )}
            </div>

            {mode === "component" && (
              <input
                type="url"
                value={section.sourceUrl ?? ""}
                onChange={(e) => updateSection(sectionIndex, { sourceUrl: e.target.value || null })}
                placeholder="Source link (optional) — e.g. where this garnish idea came from"
                className="mb-3 w-full rounded-control border border-border bg-cream px-3 py-1.5 text-xs text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 focus:ring-lavender"
              />
            )}

            <div className="flex flex-col gap-2">
              {section.ingredients.map((ingredient, ingredientIndex) => (
                <div key={ingredientIndex} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={ingredient.quantity ?? ""}
                    onChange={(e) =>
                      updateIngredient(sectionIndex, ingredientIndex, { quantity: e.target.value || null })
                    }
                    placeholder="qty"
                    className="w-16 rounded-control border border-border bg-cream px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-sage"
                  />
                  <input
                    type="text"
                    value={ingredient.unit ?? ""}
                    onChange={(e) => updateIngredient(sectionIndex, ingredientIndex, { unit: e.target.value || null })}
                    placeholder="unit"
                    className="w-20 rounded-control border border-border bg-cream px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-sage"
                  />
                  <input
                    type="text"
                    value={ingredient.name}
                    onChange={(e) => updateIngredient(sectionIndex, ingredientIndex, { name: e.target.value })}
                    placeholder="ingredient"
                    className="flex-1 rounded-control border border-border bg-cream px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-sage"
                  />
                  {hasOriginal(ingredient) && (
                    <button
                      type="button"
                      onClick={() => resetIngredient(sectionIndex, ingredientIndex)}
                      title="Reset to parsed value"
                      className="shrink-0 rounded-control px-1.5 py-1 text-xs text-ink-muted hover:bg-border/60"
                    >
                      ↺
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => removeIngredient(sectionIndex, ingredientIndex)}
                    className="shrink-0 rounded-control px-1.5 py-1 text-xs text-ink-muted hover:bg-rose/30 hover:text-rose-strong"
                    aria-label="Remove ingredient"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => addIngredient(sectionIndex)}
              className="mt-3 text-xs font-medium text-sage-strong hover:underline"
            >
              + Add ingredient
            </button>
          </div>
        );
      })}

      <button
        type="button"
        onClick={() => onChange([...sections, blankSection()])}
        className="self-start rounded-control border border-dashed border-border px-3 py-1.5 text-xs font-medium text-ink-muted hover:border-sage-strong hover:text-sage-strong"
      >
        + Add {noun.toLowerCase()}
      </button>
    </div>
  );
}
