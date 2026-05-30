import type { ConversationMessage, ConversationThread, FastChatPublicConfig } from "@fastchat/core";
import { FastChatClient } from "./client.js";
export type FastChatConversationStatus = "idle" | "loading" | "sending" | "archiving" | "error";
export interface UseFastChatConversationOptions extends FastChatPublicConfig {
    fetchImpl?: typeof fetch;
    pollIntervalMs?: number;
}
export interface SendFastChatMessageInput {
    body: string;
    displayName?: string | null;
}
export interface UseFastChatConversationResult {
    client: FastChatClient;
    thread: ConversationThread | null;
    messages: ConversationMessage[];
    status: FastChatConversationStatus;
    error: Error | null;
    hasStoredGuestToken: boolean;
    open: (displayName?: string | null) => Promise<ConversationThread>;
    refresh: () => Promise<void>;
    sendMessage: (input: SendFastChatMessageInput) => Promise<ConversationMessage>;
    markRead: () => Promise<number>;
    archive: () => Promise<ConversationThread | null>;
    reopen: () => Promise<ConversationThread | null>;
    recordEvent: (eventType: string) => Promise<boolean>;
}
export declare function useFastChatConversation(options: UseFastChatConversationOptions): UseFastChatConversationResult;
//# sourceMappingURL=react.d.ts.map