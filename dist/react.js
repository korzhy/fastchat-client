import { useEffect } from "react";
import { useMutation, useQueries, useQuery, useQueryClient, } from "@tanstack/react-query";
export const fastChatAdminQueryKeys = {
    root: ["fastchat-admin"],
    channel: (config) => [
        ...fastChatAdminQueryKeys.root,
        config.siteKey,
        config.channelKey,
    ],
    threads: (config, status) => [
        ...fastChatAdminQueryKeys.channel(config),
        "threads",
        status,
    ],
    messages: (config, threadId) => [
        ...fastChatAdminQueryKeys.channel(config),
        "messages",
        threadId ?? "none",
    ],
};
export function getConversationNeedsReply(thread) {
    return thread.status === "open"
        && (thread.unread_guest_count > 0 || thread.last_message_sender_role === "guest");
}
export function getAdminStatusLabel(status) {
    switch (status) {
        case "open":
            return "Открытые";
        case "archived":
            return "Завершенные";
        case "all":
            return "Все";
        default:
            return status;
    }
}
export function invalidateFastChatAdminQueries(queryClient, config, threadId) {
    queryClient.invalidateQueries({ queryKey: fastChatAdminQueryKeys.channel(config) });
    if (threadId) {
        queryClient.invalidateQueries({
            queryKey: fastChatAdminQueryKeys.messages(config, threadId),
        });
    }
}
export function useFastChatAdminThreads(client, config, status = "open", enabled = true) {
    return useQuery({
        queryKey: fastChatAdminQueryKeys.threads(config, status),
        queryFn: () => client.listConversations({
            siteKey: config.siteKey,
            channelKey: config.channelKey,
            status,
        }),
        enabled,
        refetchInterval: enabled ? 7000 : false,
        staleTime: 2000,
    });
}
export function useFastChatAdminChannelSummaries(client, configs, enabled = true) {
    const queries = useQueries({
        queries: configs.map((config) => ({
            queryKey: fastChatAdminQueryKeys.threads(config, "open"),
            queryFn: () => client.listConversations({
                siteKey: config.siteKey,
                channelKey: config.channelKey,
                status: "open",
            }),
            enabled,
            refetchInterval: enabled ? 7000 : false,
            staleTime: 2000,
        })),
    });
    return configs.map((config, index) => {
        const query = queries[index];
        const threads = (query?.data ?? []);
        return {
            config,
            threads,
            isLoading: Boolean(query?.isLoading),
            waitingCount: threads.filter(getConversationNeedsReply).length,
            unreadCount: threads.reduce((total, thread) => total + thread.unread_guest_count, 0),
        };
    });
}
export function useFastChatAdminMessages(client, config, threadId, enabled = true) {
    return useQuery({
        queryKey: fastChatAdminQueryKeys.messages(config, threadId),
        queryFn: () => threadId ? client.listMessages(threadId) : Promise.resolve([]),
        enabled: enabled && Boolean(threadId),
        refetchInterval: enabled && threadId ? 7000 : false,
        staleTime: 1000,
    });
}
export function useSendFastChatAdminMessage(client, config) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (input) => client.sendMessage(input.threadId, input.body, input.adminDisplayName ?? undefined),
        onSuccess: (message) => {
            invalidateFastChatAdminQueries(queryClient, config, message.thread_id);
        },
    });
}
export function useMarkFastChatAdminRead(client, config) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (threadId) => client.markRead(threadId),
        onSuccess: (_result, threadId) => {
            invalidateFastChatAdminQueries(queryClient, config, threadId);
        },
    });
}
export function useArchiveFastChatAdminThread(client, config) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (threadId) => client.archive(threadId),
        onSuccess: (_thread, threadId) => {
            invalidateFastChatAdminQueries(queryClient, config, threadId);
        },
    });
}
export function useReopenFastChatAdminThread(client, config) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (threadId) => client.reopen(threadId),
        onSuccess: (_thread, threadId) => {
            invalidateFastChatAdminQueries(queryClient, config, threadId);
        },
    });
}
export function useFastChatAdminPollingInvalidation(client, config, threadId, enabled = true) {
    const queryClient = useQueryClient();
    useEffect(() => {
        if (!enabled)
            return undefined;
        const intervalId = window.setInterval(() => {
            invalidateFastChatAdminQueries(queryClient, config, threadId);
        }, 15000);
        return () => window.clearInterval(intervalId);
    }, [config, enabled, queryClient, threadId]);
    return client;
}
//# sourceMappingURL=react.js.map