export const TELEGRAM_ACTIVE_PREFIX = "fc_active:";
export const TELEGRAM_READ_PREFIX = "fc_read:";
export const TELEGRAM_DONE_PREFIX = "fc_done:";
export function buildTelegramCallback(type, threadId) {
    const prefix = type === "active" ? TELEGRAM_ACTIVE_PREFIX : type === "read" ? TELEGRAM_READ_PREFIX : TELEGRAM_DONE_PREFIX;
    return `${prefix}${threadId}`;
}
export function parseTelegramCallback(value) {
    if (typeof value !== "string")
        return null;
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
export function formatTelegramUserMessage(params) {
    const guestName = params.thread.guest_display_name?.trim() || "Гость";
    const title = `${params.label} / ${guestName} / ${params.thread.status}`;
    const activity = params.activitySummary ? `\n\nАктивность: ${params.activitySummary}` : "";
    return `${title}\n\n${params.body}${activity}`;
}
//# sourceMappingURL=telegram.js.map