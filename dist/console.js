import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useMemo, useRef, useState, } from "react";
import { getAdminStatusLabel, getConversationNeedsReply, useArchiveFastChatAdminThread, useFastChatAdminChannelSummaries, useFastChatAdminMessages, useFastChatAdminThreads, useMarkFastChatAdminRead, useReopenFastChatAdminThread, useSendFastChatAdminMessage, } from "./react.js";
const statusFilters = ["open", "archived", "all"];
function formatDateTime(value) {
    if (!value)
        return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime()))
        return "";
    return date.toLocaleString("ru-RU", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
    });
}
function getThreadPreview(thread) {
    const body = thread.last_message_body?.replace(/\s+/g, " ").trim();
    if (!body)
        return "Сообщений пока нет";
    return body.length > 110 ? `${body.slice(0, 110)}...` : body;
}
export function FastChatOperatorConsole({ client, channels, adminDisplayName, title = "FastChat", enabled = true, className, onError, }) {
    const safeChannels = channels.length > 0 ? channels : [];
    const [selectedChannelIndex, setSelectedChannelIndex] = useState(0);
    const [statusFilter, setStatusFilter] = useState("open");
    const [selectedThreadId, setSelectedThreadId] = useState(null);
    const [body, setBody] = useState("");
    const textareaRef = useRef(null);
    const messagesEndRef = useRef(null);
    const config = safeChannels[Math.min(selectedChannelIndex, safeChannels.length - 1)];
    const summaries = useFastChatAdminChannelSummaries(client, safeChannels, enabled && safeChannels.length > 1);
    const threadsQuery = useFastChatAdminThreads(client, config ?? { siteKey: "none", channelKey: "none" }, statusFilter, enabled && Boolean(config));
    const messagesQuery = useFastChatAdminMessages(client, config ?? { siteKey: "none", channelKey: "none" }, selectedThreadId, enabled && Boolean(config && selectedThreadId));
    const sendMessage = useSendFastChatAdminMessage(client, config ?? { siteKey: "none", channelKey: "none" });
    const markRead = useMarkFastChatAdminRead(client, config ?? { siteKey: "none", channelKey: "none" });
    const archiveThread = useArchiveFastChatAdminThread(client, config ?? { siteKey: "none", channelKey: "none" });
    const reopenThread = useReopenFastChatAdminThread(client, config ?? { siteKey: "none", channelKey: "none" });
    const threads = threadsQuery.data ?? [];
    const messages = messagesQuery.data ?? [];
    const selectedThread = useMemo(() => threads.find((thread) => thread.id === selectedThreadId) ?? null, [selectedThreadId, threads]);
    const isBusy = sendMessage.isPending || archiveThread.isPending || reopenThread.isPending;
    useEffect(() => {
        setSelectedThreadId(null);
        setBody("");
    }, [config?.siteKey, config?.channelKey, statusFilter]);
    useEffect(() => {
        if (!threads.length) {
            setSelectedThreadId(null);
            return;
        }
        if (!selectedThreadId || !threads.some((thread) => thread.id === selectedThreadId)) {
            setSelectedThreadId(threads[0]?.id ?? null);
        }
    }, [selectedThreadId, threads]);
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ block: "nearest" });
    }, [messages.length, selectedThreadId]);
    useEffect(() => {
        if (selectedThread?.status !== "open")
            return;
        window.requestAnimationFrame(() => textareaRef.current?.focus());
    }, [selectedThread?.status, selectedThreadId]);
    useEffect(() => {
        const textarea = textareaRef.current;
        if (!textarea)
            return;
        textarea.style.height = "auto";
        textarea.style.height = `${Math.min(Math.max(textarea.scrollHeight, 52), 160)}px`;
    }, [body, selectedThreadId]);
    async function runAction(action) {
        try {
            await action();
        }
        catch (error) {
            onError?.(error);
        }
    }
    function handleComposerKeyDown(event) {
        if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing)
            return;
        event.preventDefault();
        event.currentTarget.form?.requestSubmit();
    }
    async function handleSubmit(event) {
        event.preventDefault();
        if (!selectedThread || selectedThread.status !== "open" || sendMessage.isPending)
            return;
        const submittedBody = body.trim();
        if (!submittedBody)
            return;
        await runAction(async () => {
            await sendMessage.mutateAsync({
                threadId: selectedThread.id,
                body: submittedBody,
                ...(adminDisplayName !== undefined ? { adminDisplayName } : {}),
            });
            setBody("");
        });
    }
    if (!config) {
        return (_jsxs("section", { className: ["fc-operator-console", className].filter(Boolean).join(" "), children: [_jsx("h2", { children: title }), _jsx("p", { children: "\u041A\u0430\u043D\u0430\u043B\u044B \u043D\u0435 \u043D\u0430\u0441\u0442\u0440\u043E\u0435\u043D\u044B." })] }));
    }
    return (_jsxs("section", { className: ["fc-operator-console", className].filter(Boolean).join(" "), children: [_jsxs("header", { className: "fc-operator-header", children: [_jsxs("div", { children: [_jsx("h2", { children: title }), _jsx("p", { children: config.description ?? config.label })] }), _jsx("button", { type: "button", onClick: () => void threadsQuery.refetch(), children: "\u041E\u0431\u043D\u043E\u0432\u0438\u0442\u044C" })] }), safeChannels.length > 1 ? (_jsx("nav", { className: "fc-operator-channels", "aria-label": "\u041A\u0430\u043D\u0430\u043B\u044B FastChat", children: safeChannels.map((channel, index) => {
                    const summary = summaries.find((item) => item.config === channel);
                    return (_jsxs("button", { type: "button", "aria-pressed": index === selectedChannelIndex, onClick: () => setSelectedChannelIndex(index), children: [channel.label, summary?.waitingCount ? _jsx("span", { children: summary.waitingCount }) : null] }, `${channel.siteKey}:${channel.channelKey}`));
                }) })) : null, _jsx("div", { className: "fc-operator-statuses", children: statusFilters.map((filter) => (_jsx("button", { type: "button", "aria-pressed": statusFilter === filter, onClick: () => setStatusFilter(filter), children: getAdminStatusLabel(filter) }, filter))) }), _jsxs("div", { className: "fc-operator-layout", children: [_jsxs("aside", { className: "fc-operator-thread-list", children: [_jsxs("p", { children: ["\u0414\u0438\u0430\u043B\u043E\u0433\u0438: ", threadsQuery.isLoading ? "..." : threads.length] }), threads.map((thread) => (_jsxs("button", { type: "button", "aria-pressed": thread.id === selectedThreadId, onClick: () => {
                                    setSelectedThreadId(thread.id);
                                    setBody("");
                                }, children: [_jsx("strong", { children: thread.guest_display_name?.trim() || "Гость" }), _jsx("small", { children: formatDateTime(thread.last_message_at ?? thread.created_at) }), getConversationNeedsReply(thread) ? _jsx("span", { children: "\u0416\u0434\u0435\u0442 \u043E\u0442\u0432\u0435\u0442\u0430" }) : null, _jsx("p", { children: getThreadPreview(thread) })] }, thread.id)))] }), _jsx("main", { className: "fc-operator-messages", children: selectedThread ? (_jsxs(_Fragment, { children: [_jsxs("header", { children: [_jsxs("div", { children: [_jsx("strong", { children: selectedThread.guest_display_name?.trim() || "Гость" }), _jsx("span", { children: selectedThread.status === "open" ? "Открыт" : "Завершен" })] }), _jsxs("div", { children: [_jsx("button", { type: "button", onClick: () => runAction(() => markRead.mutateAsync(selectedThread.id)), children: "\u041F\u0440\u043E\u0447\u0438\u0442\u0430\u043D\u043E" }), selectedThread.status === "open" ? (_jsx("button", { type: "button", disabled: isBusy, onClick: () => runAction(() => archiveThread.mutateAsync(selectedThread.id)), children: "\u0417\u0430\u0432\u0435\u0440\u0448\u0438\u0442\u044C" })) : (_jsx("button", { type: "button", disabled: isBusy, onClick: () => runAction(() => reopenThread.mutateAsync(selectedThread.id)), children: "\u0412\u043E\u0437\u043E\u0431\u043D\u043E\u0432\u0438\u0442\u044C" }))] })] }), _jsxs("div", { className: "fc-operator-message-scroll", children: [messages.map((message) => (_jsxs("article", { "data-role": message.sender_role, children: [_jsxs("small", { children: [message.sender_role === "admin" ? "Оператор" : message.sender_display_name || "Гость", " \u00B7 ", formatDateTime(message.created_at)] }), _jsx("p", { children: message.body })] }, message.id))), _jsx("div", { ref: messagesEndRef })] }), _jsxs("form", { onSubmit: handleSubmit, children: [selectedThread.status !== "open" ? _jsx("p", { children: "\u0414\u0438\u0430\u043B\u043E\u0433 \u0437\u0430\u0432\u0435\u0440\u0448\u0435\u043D. \u0412\u043E\u0437\u043E\u0431\u043D\u043E\u0432\u0438\u0442\u0435 \u0435\u0433\u043E, \u0447\u0442\u043E\u0431\u044B \u043E\u0442\u0432\u0435\u0442\u0438\u0442\u044C." }) : null, _jsx("textarea", { ref: textareaRef, value: body, disabled: selectedThread.status !== "open" || isBusy, onChange: (event) => setBody(event.target.value), onKeyDown: handleComposerKeyDown, placeholder: "\u041E\u0442\u0432\u0435\u0442 \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044E...", rows: 1 }), _jsx("button", { type: "submit", disabled: selectedThread.status !== "open" || isBusy || !body.trim(), children: "\u041E\u0442\u043F\u0440\u0430\u0432\u0438\u0442\u044C" })] })] })) : (_jsx("p", { children: "\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0434\u0438\u0430\u043B\u043E\u0433." })) })] })] }));
}
//# sourceMappingURL=console.js.map