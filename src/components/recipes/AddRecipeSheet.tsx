"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { RecipeForm } from "@/components/recipes/RecipeForm";
import { parseRecipeFromUrl } from "@/lib/actions/recipe-actions";
import type { ParsedRecipeDraft } from "@/lib/types";

type Category = { id: string; slug: string; name: string; allowsLinkImport: boolean };

type Step = "choice" | "link" | "fetching" | "form";

// Always mounted on the category page; visibility is driven by the `?add=1`
// search param (rather than local-only state) so the sheet survives a
// refresh or the browser back button, and so the empty-state CTA can open
// it with a plain <Link href="?add=1"> instead of needing shared client state.
export function AddRecipeSheet({ category }: { category: Category }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isOpen = searchParams.get("add") === "1";

  const dialogRef = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState<Step>(category.allowsLinkImport ? "choice" : "form");
  const [linkValue, setLinkValue] = useState("");
  const [linkError, setLinkError] = useState<string | null>(null);
  const [draft, setDraft] = useState<ParsedRecipeDraft | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  function close() {
    router.push(`/${category.slug}`, { scroll: false });
  }

  function reset() {
    setStep(category.allowsLinkImport ? "choice" : "form");
    setLinkValue("");
    setLinkError(null);
    setDraft(null);
  }

  function handleClose() {
    close();
    reset();
  }

  async function handleFetch(e: React.FormEvent) {
    e.preventDefault();
    if (!linkValue.trim()) return;
    setLinkError(null);
    setStep("fetching");
    const result = await parseRecipeFromUrl(linkValue.trim());
    setDraft(result);
    setStep("form");
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={handleClose}
      onCancel={handleClose}
      className="m-0 h-full max-h-full w-full max-w-full bg-transparent p-0 backdrop:bg-ink/30 sm:m-auto sm:h-fit sm:max-h-[85vh] sm:w-full sm:max-w-lg"
    >
      <div className="flex h-full max-h-[100dvh] w-full flex-col overflow-hidden rounded-t-card bg-surface sm:h-auto sm:max-h-[85vh] sm:rounded-card sm:border sm:border-border sm:shadow-card">
        <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-4">
          <h2 className="font-heading text-lg text-ink">Add to {category.name}</h2>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-control px-2 py-1 text-ink-muted hover:bg-border/60"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          {step === "choice" && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setStep("link")}
                className="flex flex-col items-center gap-2 rounded-card border border-border bg-cream px-4 py-8 text-center transition hover:border-sage-strong"
              >
                <span className="text-2xl">🔗</span>
                <span className="font-heading text-base text-ink">Paste a link</span>
                <span className="text-xs text-ink-muted">Import from a recipe on the web</span>
              </button>
              <button
                type="button"
                onClick={() => setStep("form")}
                className="flex flex-col items-center gap-2 rounded-card border border-border bg-cream px-4 py-8 text-center transition hover:border-sage-strong"
              >
                <span className="text-2xl">✍️</span>
                <span className="font-heading text-base text-ink">Write my own</span>
                <span className="text-xs text-ink-muted">Start from a blank recipe</span>
              </button>
            </div>
          )}

          {step === "link" && (
            <form onSubmit={handleFetch} className="flex flex-col gap-3">
              <label className="text-xs font-medium text-ink-muted">Recipe URL</label>
              <input
                type="url"
                required
                value={linkValue}
                onChange={(e) => setLinkValue(e.target.value)}
                placeholder="https://example.com/recipe"
                autoFocus
                className="rounded-control border border-border bg-cream px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sage"
              />
              {linkError && <p className="text-sm text-rose-strong">{linkError}</p>}
              <div className="flex justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep("choice")}
                  className="rounded-control px-4 py-2 text-sm font-medium text-ink-muted hover:bg-border/60"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="rounded-control bg-sage px-5 py-2 text-sm font-medium text-sage-strong hover:brightness-95"
                >
                  Fetch recipe
                </button>
              </div>
            </form>
          )}

          {step === "fetching" && (
            <div className="flex flex-col gap-3 animate-pulse">
              <div className="h-9 w-2/3 rounded-control bg-border/60" />
              <div className="h-24 w-full rounded-control bg-border/60" />
              <div className="h-9 w-1/3 rounded-control bg-border/60" />
              <div className="h-32 w-full rounded-control bg-border/60" />
              <p className="text-center text-xs text-ink-muted">Fetching recipe…</p>
            </div>
          )}

          {step === "form" && (
            <>
              {draft?.warning && (
                <p className="mb-4 rounded-control bg-beige/30 px-3 py-2 text-sm text-beige-strong">
                  {draft.warning}
                </p>
              )}
              <RecipeForm
                category={category}
                initial={draft ?? undefined}
                onCancel={handleClose}
                onSaved={(newRecipeId) => {
                  // Creating always yields an id — go straight to the new
                  // recipe's page instead of back to the category grid.
                  // Navigating away unmounts this sheet, so there's no
                  // separate "close" step to also perform here.
                  if (newRecipeId) router.push(`/${category.slug}/${newRecipeId}`);
                }}
              />
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
