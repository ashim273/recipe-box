import { parse as parseHtml, type HTMLElement } from "node-html-parser";
import { parseIngredient } from "parse-ingredient";
import { parseISODuration } from "@/lib/duration";
import type { ParsedRecipeDraft, SectionInput, StepInput } from "@/lib/types";

const PRIVATE_HOSTNAME_PATTERNS = [
  /^localhost$/i,
  /^127\./,
  /^0\.0\.0\.0$/,
  /^10\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^192\.168\./,
  /^169\.254\./,
  /^\[?::1\]?$/,
];

function isSafeRecipeUrl(url: URL): boolean {
  if (url.protocol !== "http:" && url.protocol !== "https:") return false;
  return !PRIVATE_HOSTNAME_PATTERNS.some((pattern) => pattern.test(url.hostname));
}

function emptyDraft(sourceUrl: string, warning: string): ParsedRecipeDraft {
  return {
    title: "",
    imageUrl: null,
    servings: null,
    prepTimeMinutes: null,
    cookTimeMinutes: null,
    totalTimeMinutes: null,
    sourceUrl,
    sections: [{ id: null, name: null, sourceUrl: null, ingredients: [] }],
    steps: [],
    warning,
  };
}

// JSON-LD in the wild shows up as a single object, an array of objects, or
// wrapped in `@graph: [...]` (common with WordPress SEO plugins). This
// flattens all of those into one array of candidate nodes to search through.
function flattenJsonLdNodes(parsed: unknown): Record<string, unknown>[] {
  if (Array.isArray(parsed)) return parsed.flatMap((item) => flattenJsonLdNodes(item));
  if (parsed && typeof parsed === "object") {
    const node = parsed as Record<string, unknown>;
    const nested = "@graph" in node && Array.isArray(node["@graph"]) ? flattenJsonLdNodes(node["@graph"]) : [];
    return [node, ...nested];
  }
  return [];
}

function isRecipeNode(node: Record<string, unknown>): boolean {
  const type = node["@type"];
  const types = Array.isArray(type) ? type : [type];
  return types.some((t) => typeof t === "string" && t.toLowerCase() === "recipe");
}

function extractImageUrl(image: unknown): string | null {
  if (typeof image === "string") return image;
  if (Array.isArray(image)) return extractImageUrl(image[0]);
  if (image && typeof image === "object" && "url" in image) {
    const url = (image as { url?: unknown }).url;
    return typeof url === "string" ? url : null;
  }
  return null;
}

function extractIngredientSections(recipeIngredient: unknown): SectionInput[] {
  if (!Array.isArray(recipeIngredient)) return [{ id: null, name: null, sourceUrl: null, ingredients: [] }];

  const lines = recipeIngredient.filter((line): line is string => typeof line === "string");
  const ingredients = lines.map((line) => {
    const [parsed] = parseIngredient(line);
    if (!parsed || parsed.isGroupHeader) {
      return { id: null, quantity: null, unit: null, name: line, originalQuantity: null, originalUnit: null, originalName: line };
    }
    const quantity =
      parsed.quantity !== null
        ? parsed.quantity2 !== null
          ? `${parsed.quantity}-${parsed.quantity2}`
          : String(parsed.quantity)
        : null;
    return {
      id: null,
      quantity,
      unit: parsed.unitOfMeasure,
      name: parsed.description || line,
      originalQuantity: quantity,
      originalUnit: parsed.unitOfMeasure,
      originalName: parsed.description || line,
    };
  });

  return [{ id: null, name: null, sourceUrl: null, ingredients }];
}

// recipeInstructions can be a plain string, an array of strings, an array of
// HowToStep objects, or an array of HowToSection objects (each containing
// its own itemListElement of HowToStep) — flattened here into one ordered
// list of step text.
function extractSteps(recipeInstructions: unknown): StepInput[] {
  function flatten(value: unknown): string[] {
    if (typeof value === "string") {
      return value
        .split(/\r?\n+/)
        .map((line) => line.trim())
        .filter(Boolean);
    }
    if (Array.isArray(value)) return value.flatMap(flatten);
    if (value && typeof value === "object") {
      const node = value as Record<string, unknown>;
      if (typeof node.text === "string") return [node.text];
      if (Array.isArray(node.itemListElement)) return flatten(node.itemListElement);
    }
    return [];
  }

  return flatten(recipeInstructions).map((text) => ({ id: null, text }));
}

function extractServings(recipeYield: unknown): string | null {
  if (typeof recipeYield === "string") return recipeYield;
  if (typeof recipeYield === "number") return String(recipeYield);
  if (Array.isArray(recipeYield) && recipeYield.length > 0) return extractServings(recipeYield[0]);
  return null;
}

function findRecipeJsonLd(root: HTMLElement): Record<string, unknown> | null {
  const scripts = root.querySelectorAll('script[type="application/ld+json"]');
  for (const script of scripts) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(script.rawText);
    } catch {
      continue; // Many pages have several JSON-LD blocks; skip malformed ones.
    }
    const recipeNode = flattenJsonLdNodes(parsed).find(isRecipeNode);
    if (recipeNode) return recipeNode;
  }
  return null;
}

function metaContent(root: HTMLElement, property: string): string | null {
  const el =
    root.querySelector(`meta[property="${property}"]`) ?? root.querySelector(`meta[name="${property}"]`);
  return el?.getAttribute("content") ?? null;
}

// Server-side only (avoids browser CORS on the client). Never throws —
// every step degrades gracefully so the caller always gets a fully-shaped
// draft to render into an editable form, with `sourceUrl` always attached
// so the user can jump back to the original page.
export async function parseRecipeFromUrl(rawUrl: string): Promise<ParsedRecipeDraft> {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return emptyDraft(rawUrl, "That doesn't look like a valid URL — you can still fill this in by hand.");
  }

  if (!isSafeRecipeUrl(url)) {
    return emptyDraft(url.toString(), "That URL can't be fetched — you can still fill this in by hand.");
  }

  let html: string;
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; RecipeBox/1.0)" },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    html = await response.text();
  } catch {
    return emptyDraft(url.toString(), "Couldn't reach that page — you can still fill this in by hand.");
  }

  let root: HTMLElement;
  try {
    root = parseHtml(html);
  } catch {
    return emptyDraft(url.toString(), "Couldn't read that page — you can still fill this in by hand.");
  }

  const recipeNode = findRecipeJsonLd(root);

  if (!recipeNode) {
    const draft = emptyDraft(url.toString(), "Couldn't find recipe details on that page — you can still fill this in by hand.");
    draft.title = metaContent(root, "og:title") ?? "";
    draft.imageUrl = metaContent(root, "og:image") ?? metaContent(root, "twitter:image");
    return draft;
  }

  return {
    title: typeof recipeNode.name === "string" ? recipeNode.name : "",
    imageUrl: extractImageUrl(recipeNode.image),
    servings: extractServings(recipeNode.recipeYield),
    prepTimeMinutes: parseISODuration(recipeNode.prepTime as string | undefined),
    cookTimeMinutes: parseISODuration(recipeNode.cookTime as string | undefined),
    totalTimeMinutes: parseISODuration(recipeNode.totalTime as string | undefined),
    sourceUrl: url.toString(),
    sections: extractIngredientSections(recipeNode.recipeIngredient),
    steps: extractSteps(recipeNode.recipeInstructions),
    warning: null,
  };
}
