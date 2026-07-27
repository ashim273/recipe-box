// Converts ISO 8601 durations like "PT1H30M" or "PT45M" (the format
// schema.org recipes use for prepTime/cookTime/totalTime) to whole minutes.
// Returns null for anything that doesn't match — callers must treat that as
// "leave the field blank," never throw.
export function parseISODuration(iso: string | undefined | null): number | null {
  if (!iso) return null;
  const match = /^P(?:\d+D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?$/.exec(iso.trim());
  if (!match) return null;

  const hours = Number(match[1] ?? 0);
  const minutes = Number(match[2] ?? 0);
  const seconds = Number(match[3] ?? 0);
  const total = hours * 60 + minutes + seconds / 60;

  return total > 0 ? Math.round(total) : null;
}
