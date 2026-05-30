import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import type { ConversationListItem } from "@fastchat/core";
import type { FastChatAdminClient } from "./client.js";
import {
  getAdminStatusLabel,
  getConversationNeedsReply,
  useArchiveFastChatAdminThread,
  useFastChatAdminChannelSummaries,
  useFastChatAdminMessages,
  useFastChatAdminThreads,
  useMarkFastChatAdminRead,
  useReopenFastChatAdminThread,
  useSendFastChatAdminMessage,
  type FastChatAdminChannelConfig,
  type FastChatAdminStatusFilter,
} from "./react.js";

export interface FastChatOperatorConsoleProps {
  client: FastChatAdminClient;
  channels: FastChatAdminChannelConfig[];
  adminDisplayName?: string | null;
  title?: string;
  enabled?: boolean;
  className?: string;
  onError?: (error: unknown) => void;
}

const statusFilters: FastChatAdminStatusFilter[] = ["open", "archived", "all"];

function formatDateTime(value: string | null | undefined) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getThreadPreview(thread: ConversationListItem) {
  const body = thread.last_message_body?.replace(/\s+/g, " ").trim();
  if (!body) return "Сообщений пока нет";
  return body.length > 110 ? `${body.slice(0, 110)}...` : body;
}

export function FastChatOperatorConsole({
  client,
  channels,
  adminDisplayName,
  title = "FastChat",
  enabled = true,
  className,
  onError,
}: FastChatOperatorConsoleProps) {
  const safeChannels = channels.length > 0 ? channels : [];
  const [selectedChannelIndex, setSelectedChannelIndex] = useState(0);
  const [statusFilter, setStatusFilter] = useState<FastChatAdminStatusFilter>("open");
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [body, setBody] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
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
  const selectedThread = useMemo(
    () => threads.find((thread) => thread.id === selectedThreadId) ?? null,
    [selectedThreadId, threads],
  );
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
    if (selectedThread?.status !== "open") return;
    window.requestAnimationFrame(() => textareaRef.current?.focus());
  }, [selectedThread?.status, selectedThreadId]);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(Math.max(textarea.scrollHeight, 52), 160)}px`;
  }, [body, selectedThreadId]);

  async function runAction(action: () => Promise<unknown>) {
    try {
      await action();
    } catch (error) {
      onError?.(error);
    }
  }

  function handleComposerKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;

    event.preventDefault();
    event.currentTarget.form?.requestSubmit();
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!selectedThread || selectedThread.status !== "open" || sendMessage.isPending) return;

    const submittedBody = body.trim();
    if (!submittedBody) return;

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
    return (
      <section className={["fc-operator-console", className].filter(Boolean).join(" ")}>
        <h2>{title}</h2>
        <p>Каналы не настроены.</p>
      </section>
    );
  }

  return (
    <section className={["fc-operator-console", className].filter(Boolean).join(" ")}>
      <header className="fc-operator-header">
        <div>
          <h2>{title}</h2>
          <p>{config.description ?? config.label}</p>
        </div>
        <button type="button" onClick={() => void threadsQuery.refetch()}>
          Обновить
        </button>
      </header>

      {safeChannels.length > 1 ? (
        <nav className="fc-operator-channels" aria-label="Каналы FastChat">
          {safeChannels.map((channel, index) => {
            const summary = summaries.find((item) => item.config === channel);
            return (
              <button
                key={`${channel.siteKey}:${channel.channelKey}`}
                type="button"
                aria-pressed={index === selectedChannelIndex}
                onClick={() => setSelectedChannelIndex(index)}
              >
                {channel.label}
                {summary?.waitingCount ? <span>{summary.waitingCount}</span> : null}
              </button>
            );
          })}
        </nav>
      ) : null}

      <div className="fc-operator-statuses">
        {statusFilters.map((filter) => (
          <button
            key={filter}
            type="button"
            aria-pressed={statusFilter === filter}
            onClick={() => setStatusFilter(filter)}
          >
            {getAdminStatusLabel(filter)}
          </button>
        ))}
      </div>

      <div className="fc-operator-layout">
        <aside className="fc-operator-thread-list">
          <p>Диалоги: {threadsQuery.isLoading ? "..." : threads.length}</p>
          {threads.map((thread) => (
            <button
              key={thread.id}
              type="button"
              aria-pressed={thread.id === selectedThreadId}
              onClick={() => {
                setSelectedThreadId(thread.id);
                setBody("");
              }}
            >
              <strong>{thread.guest_display_name?.trim() || "Гость"}</strong>
              <small>{formatDateTime(thread.last_message_at ?? thread.created_at)}</small>
              {getConversationNeedsReply(thread) ? <span>Ждет ответа</span> : null}
              <p>{getThreadPreview(thread)}</p>
            </button>
          ))}
        </aside>

        <main className="fc-operator-messages">
          {selectedThread ? (
            <>
              <header>
                <div>
                  <strong>{selectedThread.guest_display_name?.trim() || "Гость"}</strong>
                  <span>{selectedThread.status === "open" ? "Открыт" : "Завершен"}</span>
                </div>
                <div>
                  <button type="button" onClick={() => runAction(() => markRead.mutateAsync(selectedThread.id))}>
                    Прочитано
                  </button>
                  {selectedThread.status === "open" ? (
                    <button type="button" disabled={isBusy} onClick={() => runAction(() => archiveThread.mutateAsync(selectedThread.id))}>
                      Завершить
                    </button>
                  ) : (
                    <button type="button" disabled={isBusy} onClick={() => runAction(() => reopenThread.mutateAsync(selectedThread.id))}>
                      Возобновить
                    </button>
                  )}
                </div>
              </header>

              <div className="fc-operator-message-scroll">
                {messages.map((message) => (
                  <article key={message.id} data-role={message.sender_role}>
                    <small>
                      {message.sender_role === "admin" ? "Оператор" : message.sender_display_name || "Гость"} · {formatDateTime(message.created_at)}
                    </small>
                    <p>{message.body}</p>
                  </article>
                ))}
                <div ref={messagesEndRef} />
              </div>

              <form onSubmit={handleSubmit}>
                {selectedThread.status !== "open" ? <p>Диалог завершен. Возобновите его, чтобы ответить.</p> : null}
                <textarea
                  ref={textareaRef}
                  value={body}
                  disabled={selectedThread.status !== "open" || isBusy}
                  onChange={(event) => setBody(event.target.value)}
                  onKeyDown={handleComposerKeyDown}
                  placeholder="Ответ пользователю..."
                  rows={1}
                />
                <button type="submit" disabled={selectedThread.status !== "open" || isBusy || !body.trim()}>
                  Отправить
                </button>
              </form>
            </>
          ) : (
            <p>Выберите диалог.</p>
          )}
        </main>
      </div>
    </section>
  );
}
