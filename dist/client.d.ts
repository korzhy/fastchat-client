import type { ConversationListItem, ConversationMessage, ConversationThread } from "@fastchat/core";
export interface FastChatAdminClientOptions {
    apiBaseUrl: string;
    adminToken?: string;
    getAdminToken?: () => string | null | undefined | Promise<string | null | undefined>;
    pathPrefix?: string;
    headers?: HeadersInit | (() => HeadersInit | Promise<HeadersInit>);
    fetchImpl?: typeof fetch;
}
export interface ListConversationsOptions {
    siteKey: string;
    channelKey: string;
    status?: "open" | "archived" | "all";
    limit?: number;
}
export declare class FastChatAdminClient {
    private readonly apiBaseUrl;
    private readonly adminToken;
    private readonly getAdminToken;
    private readonly pathPrefix;
    private readonly headers;
    private readonly fetchImpl;
    constructor(options: FastChatAdminClientOptions);
    listConversations(options: ListConversationsOptions): Promise<ConversationListItem[]>;
    listMessages(threadId: string): Promise<ConversationMessage[]>;
    sendMessage(threadId: string, body: string, adminDisplayName?: string): Promise<ConversationMessage>;
    markRead(threadId: string): Promise<{
        marked: number;
    }>;
    archive(threadId: string): Promise<ConversationThread>;
    reopen(threadId: string): Promise<ConversationThread>;
    private resolveHeaders;
    private request;
}
//# sourceMappingURL=client.d.ts.map