import { createHmac, timingSafeEqual } from "node:crypto";

export const GATE_COOKIE_NAME = "recipe_box_gate";

function sign(value: string): string {
  return createHmac("sha256", process.env.GATE_SECRET!).update(value).digest("hex");
}

// Cookie value is "<timestamp>.<hmac>" — the timestamp doubles as its own
// "issued at" record, so no server-side session store is needed at all.
export function makeGateCookieValue(): string {
  const timestamp = Date.now().toString();
  return `${timestamp}.${sign(timestamp)}`;
}

export function isValidGateCookie(value: string | undefined): boolean {
  if (!value) return false;
  const [timestamp, mac] = value.split(".");
  if (!timestamp || !mac) return false;

  const expected = sign(timestamp);
  // Lengths must match before timingSafeEqual (it throws on mismatched
  // buffer lengths) — a forged cookie with a bad hmac length just fails
  // the length check instead of throwing.
  if (expected.length !== mac.length) return false;
  return timingSafeEqual(Buffer.from(expected), Buffer.from(mac));
}

export function isCorrectGatePassword(candidate: string): boolean {
  const expected = process.env.GATE_PASSWORD ?? "";
  const a = Buffer.from(candidate);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
