"use client";

import { useRef, useState, useTransition } from "react";
import { upsertNote, deleteNote } from "@/lib/actions/note-actions";

type Anchor = { ingredientId: string; recipeId: string } | { stepId: string; recipeId: string };

// A small pinned comment, Google-Docs-style: a speech-bubble icon next to an
// ingredient row or step, filled/accent when a note exists, outline when it
// doesn't. Uses the native Popover API (no modal library) for built-in
// light-dismiss, but positions itself manually next to the trigger button —
// CSS anchor positioning (the "proper" way to anchor a popover to its
// trigger) isn't supported in Safari yet, so a popover left to its default
// placement renders pinned at the viewport's top-left instead of next to
// the row it's commenting on.
export function NoteBubble({ anchor, existingNote }: { anchor: Anchor; existingNote: { id: string; body: string } | null }) {
  const popoverId = `note-${"ingredientId" in anchor ? anchor.ingredientId : anchor.stepId}`;
  const buttonRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [body, setBody] = useState(existingNote?.body ?? "");
  const [isPending, startTransition] = useTransition();
  const hasNote = Boolean(existingNote);

  function openPopover() {
    const button = buttonRef.current;
    const popover = popoverRef.current as (HTMLDivElement & { showPopover?: () => void }) | null;
    if (!button || !popover) return;

    const rect = button.getBoundingClientRect();
    const popoverWidth = 288; // matches w-72 below
    popover.style.top = `${rect.bottom + 6}px`;
    popover.style.left = `${Math.max(8, Math.min(rect.left, window.innerWidth - popoverWidth - 8))}px`;
    popover.showPopover?.();
  }

  function closePopover() {
    (popoverRef.current as unknown as { hidePopover?: () => void } | null)?.hidePopover?.();
  }

  function handleSave() {
    startTransition(async () => {
      await upsertNote(anchor, body);
      closePopover();
    });
  }

  function handleDelete() {
    if (!existingNote) return;
    startTransition(async () => {
      await deleteNote(existingNote.id);
      setBody("");
      closePopover();
    });
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={openPopover}
        title={hasNote ? "View/edit note" : "Add a note"}
        className={`shrink-0 rounded-pill p-1 text-sm transition ${
          hasNote ? "text-beige-strong" : "text-ink-muted/40 hover:text-ink-muted"
        }`}
        aria-label={hasNote ? "View note" : "Add note"}
      >
        {hasNote ? "💬" : "🗨"}
      </button>
      <div
        ref={popoverRef}
        id={popoverId}
        popover="auto"
        className="fixed m-0 w-72 rounded-card border border-border bg-surface p-4 shadow-card"
      >
        <label className="mb-1.5 block text-xs font-medium text-ink-muted">Note to self</label>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={3}
          placeholder="e.g. go easy on the mixing here or it gets tough"
          className="w-full resize-y rounded-control border border-border bg-cream px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sage"
          autoFocus
        />
        <div className="mt-3 flex justify-end gap-2">
          {hasNote && (
            <button
              type="button"
              disabled={isPending}
              onClick={handleDelete}
              className="rounded-control px-3 py-1.5 text-xs font-medium text-ink-muted hover:bg-rose/30 hover:text-rose-strong"
            >
              Delete
            </button>
          )}
          <button
            type="button"
            disabled={isPending}
            onClick={handleSave}
            className="rounded-control bg-sage px-3 py-1.5 text-xs font-medium text-sage-strong hover:brightness-95 disabled:opacity-60"
          >
            Save
          </button>
        </div>
      </div>
    </>
  );
}
