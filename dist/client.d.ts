import type { ConversationMessage, ConversationThread, FastChatPublicConfig } from "@fastchat/core";
export interface FastChatClientOptions extends FastChatPublicConfig {
    fetchImpl?: typeof fetch;
    /**
     * Optional override for guest-token retrieval. When provided, the client uses
     * this instead of its built-in localStorage management. Useful for host apps
     * (e.g. an existing site) that already store the guest token under their own
     * key and need the client to reuse it rather than mint a new one.
     */
    getGuestToken?: () => string;
}
export declare class FastChatClient {
    private readonly config;
    private readonly fetchImpl;
    private readonly tokenKey;
    private readonly getGuestTokenOverride;
    constructor(options: FastChatClientOptions);
    getStoredGuestToken(): string | null;
    getOrCreateGuestToken(): string;
    /**
     * Fetches the caller's existing open thread for the configured site/channel,
     * or null when none exists. Unlike getOrCreateThread this never creates one.
     */
    getOpenThread(): Promise<ConversationThread | null>;
    getOrCreateThread(displayName?: string | null, honeypot?: string): Promise<ConversationThread>;
    listMessages(threadId: string): Promise<ConversationMessage[]>;
    getThread(threadId: string): Promise<ConversationThread>;
    sendMessage(threadId: string, body: string, displayName?: string | null, honeypot?: string): Promise<ConversationMessage>;
    markRead(threadId: string): Promise<{
        marked: number;
    }>;
    archive(threadId: string): Promise<ConversationThread>;
    reopen(threadId: string): Promise<ConversationThread>;
    recordEvent(threadId: string, eventType: string): Promise<{
        ok: true;
    }>;
    private request;
}
//# sourceMappingURL=client.d.ts.map