export declare const MAX_MESSAGE_BODY_LENGTH = 4000;
export declare const MAX_DISPLAY_NAME_LENGTH = 80;
export declare function normalizeKey(value: unknown, label: string): string;
export declare function validateMessageBody(value: unknown): string;
export declare function normalizeDisplayName(value: unknown): string | null;
export declare function validateGuestToken(value: unknown): string;
export declare function normalizeThreadStatus(value: unknown): "open" | "archived" | "all";
/**
 * Name of the hidden honeypot field. Legitimate clients leave it empty; naive
 * bots that auto-fill every field will populate it. The name is intentionally
 * plausible-looking so bots are tempted to fill it.
 */
export declare const HONEYPOT_FIELD = "contact_channel";
/**
 * Returns true when the honeypot field carries any non-whitespace content,
 * which marks the submission as automated spam.
 */
export declare function isHoneypotTriggered(body: Record<string, unknown>): boolean;
//# sourceMappingURL=validation.d.ts.map