export type ConversationSiteKey = string;
export type ConversationChannelKey = string;
export type ConversationStatus = "open" | "archived";
export type ConversationSenderRole = "guest" | "admin" | "system";
export type ConversationLifecycleEventType = "opened" | "archived" | "reopened" | "user_closed" | "user_minimized";
export interface FastChatPublicConfig {
    apiBaseUrl: string;
    siteKey: ConversationSiteKey;
    channelKey: ConversationChannelKey;
    title: string;
    emptyText: string;
    storagePrefix: string;
    theme?: string;
    themeClassName?: string;
}
export interface ConversationThread {
    id: string;
    site_key: ConversationSiteKey;
    channel_key: ConversationChannelKey;
    status: ConversationStatus;
    guest_display_name: string | null;
    created_at: string;
    updated_at: string;
    last_message_at: string | null;
    metadata: Record<string, unknown>;
}
export interface ConversationMessage {
    id: string;
    thread_id: string;
    sender_role: ConversationSenderRole;
    sender_display_name: string | null;
    body: string;
    created_at: string;
    read_by_guest_at: string | null;
    read_by_admin_at: string | null;
    metadata: Record<string, unknown>;
}
export interface ConversationListItem extends ConversationThread {
    last_message_body: string | null;
    last_message_sender_role: ConversationSenderRole | null;
    unread_guest_count: number;
    unread_admin_count: number;
}
export interface TelegramRoute {
    site_key: ConversationSiteKey;
    channel_key: ConversationChannelKey;
    bot_key: string;
    telegram_chat_id: string;
    telegram_label: string;
    enabled: boolean;
}
//# sourceMappingURL=types.d.ts.map