import type { ConversationThread } from "./types.js";

export const TELEGRAM_ACTIVE_PREFIX = "fc_active:";
export const TELEGRAM_READ_PREFIX = "fc_read:";
export const TELEGRAM_DONE_PREFIX = "fc_done:";

export type TelegramCallback =
  | { type: "active"; threadId: string }
  | { type: "read"; threadId: string }
  | { type: "done"; threadId: string };

export function buildTelegramCallback(type: TelegramCallback["type"], threadId: string): string {
  const prefix =
    type === "active" ? TELEGRAM_ACTIVE_PREFIX : type === "read" ? TELEGRAM_READ_PREFIX : TELEGRAM_DONE_PREFIX;
  return `${prefix}${threadId}`;
}

export function parseTelegramCallback(value: unknown): TelegramCallback | null {
  if (typeof value !== "string") return null;

  if (value.startsWith(TELEGRAM_ACTIVE_PREFIX)) {
    return { type: "active", threadId: value.slice(TELEGRAM_ACTIVE_PREFIX.length) };
  }
  if (value.startsWith(TELEGRAM_READ_PREFIX)) {
    return { type: "read", threadId: value.slice(TELEGRAM_READ_PREFIX.length) };
  }
  if (value.startsWith(TELEGRAM_DONE_PREFIX)) {
    return { type: "done", threadId: value.slice(TELEGRAM_DONE_PREFIX.length) };
  }

  return null;
}

export function formatTelegramUserMessage(params: {
  label: string;
  thread: Pick<ConversationThread, "status" | "guest_display_name">;
  body: string;
  activitySummary?: string | null;
}): string {
  const guestName = params.thread.guest_display_name?.trim() || "Гость";
  const title = `${params.label} / ${guestName} / ${params.thread.status}`;
  const activity = params.activitySummary ? `\n\nАктивность: ${params.activitySummary}` : "";
  return `${title}\n\n${params.body}${activity}`;
}
