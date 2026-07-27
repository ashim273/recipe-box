"use client";

import type { StepInput } from "@/lib/types";

function blankStep(): StepInput {
  return { id: null, text: "" };
}

export { blankStep };

export function StepsEditor({
  steps,
  onChange,
}: {
  steps: StepInput[];
  onChange: (steps: StepInput[]) => void;
}) {
  function updateStep(index: number, text: string) {
    onChange(steps.map((s, i) => (i === index ? { ...s, text } : s)));
  }

  function removeStep(index: number) {
    const next = steps.filter((_, i) => i !== index);
    onChange(next.length > 0 ? next : [blankStep()]);
  }

  function moveStep(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= steps.length) return;
    const next = [...steps];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }

  return (
    <div className="flex flex-col gap-2">
      {steps.map((step, index) => (
        <div key={index} className="flex items-start gap-2">
          <span className="mt-2 flex h-6 w-6 shrink-0 items-center justify-center rounded-pill bg-border/60 text-xs font-medium text-ink-muted">
            {index + 1}
          </span>
          <textarea
            value={step.text}
            onChange={(e) => updateStep(index, e.target.value)}
            placeholder={`Step ${index + 1}`}
            rows={2}
            className="flex-1 resize-y rounded-control border border-border bg-cream px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-sage"
          />
          <div className="mt-1 flex shrink-0 flex-col gap-1">
            <button
              type="button"
              onClick={() => moveStep(index, -1)}
              disabled={index === 0}
              className="rounded-control px-1.5 text-xs text-ink-muted hover:bg-border/60 disabled:opacity-30"
              aria-label="Move step up"
            >
              ↑
            </button>
            <button
              type="button"
              onClick={() => moveStep(index, 1)}
              disabled={index === steps.length - 1}
              className="rounded-control px-1.5 text-xs text-ink-muted hover:bg-border/60 disabled:opacity-30"
              aria-label="Move step down"
            >
              ↓
            </button>
          </div>
          <button
            type="button"
            onClick={() => removeStep(index)}
            className="mt-1 shrink-0 rounded-control px-1.5 py-1 text-xs text-ink-muted hover:bg-rose/30 hover:text-rose-strong"
            aria-label="Remove step"
          >
            ✕
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...steps, blankStep()])}
        className="self-start rounded-control border border-dashed border-border px-3 py-1.5 text-xs font-medium text-ink-muted hover:border-sage-strong hover:text-sage-strong"
      >
        + Add step
      </button>
    </div>
  );
}
