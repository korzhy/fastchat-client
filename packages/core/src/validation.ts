const KEY_PATTERN = /^[a-z][a-z0-9_-]{1,62}$/;
const TOKEN_MIN_LENGTH = 24;

export const MAX_MESSAGE_BODY_LENGTH = 4000;
export const MAX_DISPLAY_NAME_LENGTH = 80;

export function normalizeKey(value: unknown, label: string): string {
  if (typeof value !== "string") {
    throw new Error(`${label} must be a string`);
  }

  const normalized = value.trim().toLowerCase();
  if (!KEY_PATTERN.test(normalized)) {
    throw new Error(`${label} is invalid`);
  }

  return normalized;
}

export function validateMessageBody(value: unknown): string {
  if (typeof value !== "string") {
    throw new Error("Message body must be a string");
  }

  const body = value.trim();
  if (!body || body.length > MAX_MESSAGE_BODY_LENGTH) {
    throw new Error("Message body is invalid");
  }

  return body;
}

export function normalizeDisplayName(value: unknown): string | null {
  if (typeof value !== "string") return null;

  const name = value.trim().replace(/\s+/g, " ");
  if (!name) return null;

  return name.slice(0, MAX_DISPLAY_NAME_LENGTH);
}

export function validateGuestToken(value: unknown): string {
  if (typeof value !== "string" || value.trim().length < TOKEN_MIN_LENGTH) {
    throw new Error("Guest token is invalid");
  }

  return value.trim();
}

export function normalizeThreadStatus(value: unknown): "open" | "archived" | "all" {
  if (value === undefined || value === null || value === "") return "open";
  if (value === "open" || value === "archived" || value === "all") return value;
  throw new Error("Thread status filter is invalid");
}

/**
 * Name of the hidden honeypot field. Legitimate clients leave it empty; naive
 * bots that auto-fill every field will populate it. The name is intentionally
 * plausible-looking so bots are tempted to fill it.
 */
export const HONEYPOT_FIELD = "contact_channel";

/**
 * Returns true when the honeypot field carries any non-whitespace content,
 * which marks the submission as automated spam.
 */
export function isHoneypotTriggered(body: Record<string, unknown>): boolean {
  const value = body[HONEYPOT_FIELD];
  return typeof value === "string" && value.trim().length > 0;
}
