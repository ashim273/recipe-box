// Shared shapes between RecipeForm (client) and recipe-actions (server).
// Kept out of recipe-actions.ts, which has a top-level "use server" and so
// can only export async functions.

export type IngredientInput = {
  id: string | null; // existing Ingredient id, or null for a newly added row
  quantity: string | null;
  unit: string | null;
  name: string;
  originalQuantity?: string | null;
  originalUnit?: string | null;
  originalName?: string | null;
};

export type SectionInput = {
  id: string | null; // existing IngredientSection id, or null if newly added
  name: string | null;
  sourceUrl: string | null;
  ingredients: IngredientInput[];
};

export type StepInput = {
  id: string | null; // existing Step id, or null if newly added
  text: string;
};

export type RecipeFormInput = {
  categoryId: string;
  title: string;
  imageUrl: string | null;
  servings: string | null;
  prepTimeMinutes: number | null;
  cookTimeMinutes: number | null;
  totalTimeMinutes: number | null;
  sourceUrl: string | null;
  sections: SectionInput[];
  steps: StepInput[];
};

// What the link-parser hands back to the client before anything is saved —
// same shape as the form input, minus categoryId (the form already knows
// which category it's being added to). `warning` is set when the fetch or
// parse didn't fully succeed (e.g. no Recipe JSON-LD found, or the page was
// unreachable) so the UI can say "couldn't find everything — fill in the
// rest by hand" instead of silently landing on a suspiciously empty form.
export type ParsedRecipeDraft = Omit<RecipeFormInput, "categoryId"> & {
  warning: string | null;
};
