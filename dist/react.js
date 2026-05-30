import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FastChatClient } from "./client.js";
function upsertMessage(messages, message) {
    return messages
        .map((currentMessage) => currentMessage.id === message.id ? message : currentMessage)
        .concat(messages.some((currentMessage) => currentMessage.id === message.id) ? [] : [message])
        .sort((first, second) => new Date(first.created_at).getTime() - new Date(second.created_at).getTime());
}
export function useFastChatConversation(options) {
    const { fetchImpl, pollIntervalMs = 7000, ...config } = options;
    const client = useMemo(() => new FastChatClient(fetchImpl ? { ...config, fetchImpl } : config), [config.apiBaseUrl, config.channelKey, config.emptyText, config.siteKey, config.storagePrefix, config.theme, config.themeClassName, config.title, fetchImpl]);
    const [thread, setThread] = useState(null);
    const [messages, setMessages] = useState([]);
    const [status, setStatus] = useState("idle");
    const [error, setError] = useState(null);
    const threadRef = useRef(null);
    const hasStoredGuestToken = Boolean(typeof window !== "undefined" && client.getStoredGuestToken());
    useEffect(() => {
        threadRef.current = thread;
    }, [thread]);
    const refresh = useCallback(async () => {
        const currentThread = threadRef.current;
        if (!currentThread)
            return;
        const [nextThread, nextMessages] = await Promise.all([
            client.getThread(currentThread.id),
            client.listMessages(currentThread.id),
        ]);
        setThread(nextThread);
        setMessages(nextMessages);
    }, [client]);
    const open = useCallback(async (displayName) => {
        setStatus("loading");
        setError(null);
        try {
            const nextThread = await client.getOrCreateThread(displayName);
            const nextMessages = await client.listMessages(nextThread.id);
            setThread(nextThread);
            setMessages(nextMessages);
            setStatus("idle");
            return nextThread;
        }
        catch (caughtError) {
            const normalizedError = caughtError instanceof Error ? caughtError : new Error("FastChat open failed");
            setError(normalizedError);
            setStatus("error");
            throw normalizedError;
        }
    }, [client]);
    const sendMessage = useCallback(async (input) => {
        const activeThread = threadRef.current ?? await open(input.displayName);
        if (activeThread.status !== "open") {
            throw new Error("Conversation is archived");
        }
        setStatus("sending");
        setError(null);
        try {
            const message = await client.sendMessage(activeThread.id, input.body, input.displayName);
            setMessages((currentMessages) => upsertMessage(currentMessages, message));
            setThread((currentThread) => currentThread
                ? { ...currentThread, last_message_at: message.created_at, updated_at: message.created_at }
                : currentThread);
            setStatus("idle");
            return message;
        }
        catch (caughtError) {
            const normalizedError = caughtError instanceof Error ? caughtError : new Error("FastChat send failed");
            setError(normalizedError);
            setStatus("error");
            throw normalizedError;
        }
    }, [client, open]);
    const markRead = useCallback(async () => {
        const currentThread = threadRef.current;
        if (!currentThread)
            return 0;
        const result = await client.markRead(currentThread.id);
        if (result.marked > 0)
            await refresh();
        return result.marked;
    }, [client, refresh]);
    const archive = useCallback(async () => {
        const currentThread = threadRef.current;
        if (!currentThread)
            return null;
        setStatus("archiving");
        try {
            const nextThread = await client.archive(currentThread.id);
            setThread(nextThread);
            setStatus("idle");
            return nextThread;
        }
        catch (caughtError) {
            const normalizedError = caughtError instanceof Error ? caughtError : new Error("FastChat archive failed");
            setError(normalizedError);
            setStatus("error");
            throw normalizedError;
        }
    }, [client]);
    const reopen = useCallback(async () => {
        const currentThread = threadRef.current;
        if (!currentThread)
            return null;
        setStatus("archiving");
        try {
            const nextThread = await client.reopen(currentThread.id);
            setThread(nextThread);
            setStatus("idle");
            return nextThread;
        }
        catch (caughtError) {
            const normalizedError = caughtError instanceof Error ? caughtError : new Error("FastChat reopen failed");
            setError(normalizedError);
            setStatus("error");
            throw normalizedError;
        }
    }, [client]);
    const recordEvent = useCallback(async (eventType) => {
        const currentThread = threadRef.current;
        if (!currentThread)
            return false;
        const result = await client.recordEvent(currentThread.id, eventType);
        return result.ok === true;
    }, [client]);
    useEffect(() => {
        if (!hasStoredGuestToken)
            return undefined;
        let cancelled = false;
        void open().catch(() => undefined);
        const intervalId = window.setInterval(() => {
            if (!cancelled)
                void refresh().catch(() => undefined);
        }, pollIntervalMs);
        return () => {
            cancelled = true;
            window.clearInterval(intervalId);
        };
    }, [hasStoredGuestToken, open, pollIntervalMs, refresh]);
    return {
        client,
        thread,
        messages,
        status,
        error,
        hasStoredGuestToken,
        open,
        refresh,
        sendMessage,
        markRead,
        archive,
        reopen,
        recordEvent,
    };
}
//# sourceMappingURL=react.js.map