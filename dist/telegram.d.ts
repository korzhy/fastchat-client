import type { ConversationThread } from "./types.js";
export declare const TELEGRAM_ACTIVE_PREFIX = "fc_active:";
export declare const TELEGRAM_READ_PREFIX = "fc_read:";
export declare const TELEGRAM_DONE_PREFIX = "fc_done:";
export type TelegramCallback = {
    type: "active";
    threadId: string;
} | {
    type: "read";
    threadId: string;
} | {
    type: "done";
    threadId: string;
};
export declare function buildTelegramCallback(type: TelegramCallback["type"], threadId: string): string;
export declare function parseTelegramCallback(value: unknown): TelegramCallback | null;
export declare function formatTelegramUserMessage(params: {
    label: string;
    thread: Pick<ConversationThread, "status" | "guest_display_name">;
    body: string;
    activitySummary?: string | null;
}): string;
//# sourceMappingURL=telegram.d.ts.map