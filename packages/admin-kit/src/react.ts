import { useEffect } from "react";
import {
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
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

export const fastChatAdminQueryKeys = {
  root: ["fastchat-admin"] as const,
  channel: (config: Pick<FastChatAdminChannelConfig, "siteKey" | "channelKey">) => [
    ...fastChatAdminQueryKeys.root,
    config.siteKey,
    config.channelKey,
  ] as const,
  threads: (
    config: Pick<FastChatAdminChannelConfig, "siteKey" | "channelKey">,
    status: FastChatAdminStatusFilter,
  ) => [
    ...fastChatAdminQueryKeys.channel(config),
    "threads",
    status,
  ] as const,
  messages: (
    config: Pick<FastChatAdminChannelConfig, "siteKey" | "channelKey">,
    threadId: string | null | undefined,
  ) => [
    ...fastChatAdminQueryKeys.channel(config),
    "messages",
    threadId ?? "none",
  ] as const,
};

export function getConversationNeedsReply(thread: ConversationListItem) {
  return thread.status === "open"
    && (thread.unread_guest_count > 0 || thread.last_message_sender_role === "guest");
}

export function getAdminStatusLabel(status: FastChatAdminStatusFilter) {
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

export function invalidateFastChatAdminQueries(
  queryClient: QueryClient,
  config: Pick<FastChatAdminChannelConfig, "siteKey" | "channelKey">,
  threadId?: string | null,
) {
  queryClient.invalidateQueries({ queryKey: fastChatAdminQueryKeys.channel(config) });
  if (threadId) {
    queryClient.invalidateQueries({
      queryKey: fastChatAdminQueryKeys.messages(config, threadId),
    });
  }
}

export function useFastChatAdminThreads(
  client: FastChatAdminClient,
  config: Pick<FastChatAdminChannelConfig, "siteKey" | "channelKey">,
  status: FastChatAdminStatusFilter = "open",
  enabled = true,
) {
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

export function useFastChatAdminChannelSummaries(
  client: FastChatAdminClient,
  configs: FastChatAdminChannelConfig[],
  enabled = true,
): FastChatAdminChannelSummary[] {
  const queries = useQueries({
    queries: configs.map((config) => ({
      queryKey: fastChatAdminQueryKeys.threads(config, "open" as const),
      queryFn: () => client.listConversations({
        siteKey: config.siteKey,
        channelKey: config.channelKey,
        status: "open" as const,
      }),
      enabled,
      refetchInterval: enabled ? 7000 : false,
      staleTime: 2000,
    })),
  });

  return configs.map((config, index) => {
    const query = queries[index];
    const threads = (query?.data ?? []) as ConversationListItem[];

    return {
      config,
      threads,
      isLoading: Boolean(query?.isLoading),
      waitingCount: threads.filter(getConversationNeedsReply).length,
      unreadCount: threads.reduce((total, thread) => total + thread.unread_guest_count, 0),
    };
  });
}

export function useFastChatAdminMessages(
  client: FastChatAdminClient,
  config: Pick<FastChatAdminChannelConfig, "siteKey" | "channelKey">,
  threadId: string | null | undefined,
  enabled = true,
) {
  return useQuery({
    queryKey: fastChatAdminQueryKeys.messages(config, threadId),
    queryFn: () => threadId ? client.listMessages(threadId) : Promise.resolve([] as ConversationMessage[]),
    enabled: enabled && Boolean(threadId),
    refetchInterval: enabled && threadId ? 7000 : false,
    staleTime: 1000,
  });
}

export function useSendFastChatAdminMessage(
  client: FastChatAdminClient,
  config: Pick<FastChatAdminChannelConfig, "siteKey" | "channelKey">,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: {
      threadId: string;
      body: string;
      adminDisplayName?: string | null;
    }) => client.sendMessage(input.threadId, input.body, input.adminDisplayName ?? undefined),
    onSuccess: (message) => {
      invalidateFastChatAdminQueries(queryClient, config, message.thread_id);
    },
  });
}

export function useMarkFastChatAdminRead(
  client: FastChatAdminClient,
  config: Pick<FastChatAdminChannelConfig, "siteKey" | "channelKey">,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (threadId: string) => client.markRead(threadId),
    onSuccess: (_result, threadId) => {
      invalidateFastChatAdminQueries(queryClient, config, threadId);
    },
  });
}

export function useArchiveFastChatAdminThread(
  client: FastChatAdminClient,
  config: Pick<FastChatAdminChannelConfig, "siteKey" | "channelKey">,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (threadId: string) => client.archive(threadId),
    onSuccess: (_thread, threadId) => {
      invalidateFastChatAdminQueries(queryClient, config, threadId);
    },
  });
}

export function useReopenFastChatAdminThread(
  client: FastChatAdminClient,
  config: Pick<FastChatAdminChannelConfig, "siteKey" | "channelKey">,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (threadId: string) => client.reopen(threadId),
    onSuccess: (_thread, threadId) => {
      invalidateFastChatAdminQueries(queryClient, config, threadId);
    },
  });
}

export function useFastChatAdminPollingInvalidation(
  client: FastChatAdminClient,
  config: Pick<FastChatAdminChannelConfig, "siteKey" | "channelKey">,
  threadId: string | null | undefined,
  enabled = true,
) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!enabled) return undefined;

    const intervalId = window.setInterval(() => {
      invalidateFastChatAdminQueries(queryClient, config, threadId);
    }, 15000);

    return () => window.clearInterval(intervalId);
  }, [config, enabled, queryClient, threadId]);

  return client;
}
