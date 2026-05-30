import { type QueryClient } from "@tanstack/react-query";
import type { ConversationListItem, ConversationMessage } from "@fastchat/core";
import type { FastChatAdminClient, ListConversationsOptions } from "./client.js";
export type FastChatAdminStatusFilter = NonNullable<ListConversationsOptions["status"]>;
export interface FastChatAdminChannelConfig {
    siteKey: string;
    channelKey: string;
    label: string;
    title?: string;
    description?: string;
    storageKey?: string;
}
export interface FastChatAdminChannelSummary {
    config: FastChatAdminChannelConfig;
    threads: ConversationListItem[];
    isLoading: boolean;
    waitingCount: number;
    unreadCount: number;
}
export declare const fastChatAdminQueryKeys: {
    root: readonly ["fastchat-admin"];
    channel: (config: Pick<FastChatAdminChannelConfig, "siteKey" | "channelKey">) => readonly ["fastchat-admin", string, string];
    threads: (config: Pick<FastChatAdminChannelConfig, "siteKey" | "channelKey">, status: FastChatAdminStatusFilter) => readonly ["fastchat-admin", string, string, "threads", FastChatAdminStatusFilter];
    messages: (config: Pick<FastChatAdminChannelConfig, "siteKey" | "channelKey">, threadId: string | null | undefined) => readonly ["fastchat-admin", string, string, "messages", string];
};
export declare function getConversationNeedsReply(thread: ConversationListItem): boolean;
export declare function getAdminStatusLabel(status: FastChatAdminStatusFilter): "Открытые" | "Завершенные" | "Все";
export declare function invalidateFastChatAdminQueries(queryClient: QueryClient, config: Pick<FastChatAdminChannelConfig, "siteKey" | "channelKey">, threadId?: string | null): void;
export declare function useFastChatAdminThreads(client: FastChatAdminClient, config: Pick<FastChatAdminChannelConfig, "siteKey" | "channelKey">, status?: FastChatAdminStatusFilter, enabled?: boolean): import("@tanstack/react-query").UseQueryResult<NoInfer<ConversationListItem[]>, Error>;
export declare function useFastChatAdminChannelSummaries(client: FastChatAdminClient, configs: FastChatAdminChannelConfig[], enabled?: boolean): FastChatAdminChannelSummary[];
export declare function useFastChatAdminMessages(client: FastChatAdminClient, config: Pick<FastChatAdminChannelConfig, "siteKey" | "channelKey">, threadId: string | null | undefined, enabled?: boolean): import("@tanstack/react-query").UseQueryResult<NoInfer<ConversationMessage[]>, Error>;
export declare function useSendFastChatAdminMessage(client: FastChatAdminClient, config: Pick<FastChatAdminChannelConfig, "siteKey" | "channelKey">): import("@tanstack/react-query").UseMutationResult<ConversationMessage, Error, {
    threadId: string;
    body: string;
    adminDisplayName?: string | null;
}, unknown>;
export declare function useMarkFastChatAdminRead(client: FastChatAdminClient, config: Pick<FastChatAdminChannelConfig, "siteKey" | "channelKey">): import("@tanstack/react-query").UseMutationResult<{
    marked: number;
}, Error, string, unknown>;
export declare function useArchiveFastChatAdminThread(client: FastChatAdminClient, config: Pick<FastChatAdminChannelConfig, "siteKey" | "channelKey">): import("@tanstack/react-query").UseMutationResult<import("@fastchat/core").ConversationThread, Error, string, unknown>;
export declare function useReopenFastChatAdminThread(client: FastChatAdminClient, config: Pick<FastChatAdminChannelConfig, "siteKey" | "channelKey">): import("@tanstack/react-query").UseMutationResult<import("@fastchat/core").ConversationThread, Error, string, unknown>;
export declare function useFastChatAdminPollingInvalidation(client: FastChatAdminClient, config: Pick<FastChatAdminChannelConfig, "siteKey" | "channelKey">, threadId: string | null | undefined, enabled?: boolean): FastChatAdminClient;
//# sourceMappingURL=react.d.ts.map