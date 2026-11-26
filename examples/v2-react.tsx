import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { FeyChatClient, MAX_MESSAGE_LENGTH, type Snapshot } from "@feychat/client";

export function SupportChat({ widgetKey }: { widgetKey: string }) {
  const client = useMemo(() => new FeyChatClient({ widgetKey }), [widgetKey]);
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const pending = useRef<{ message: string; threadId?: string; requestId: string }>(undefined);

  useEffect(() => {
    let active = true;
    void client.ready().catch(() => { if (active) setError("Chat is unavailable."); });
    void client.getSnapshot().then(value => {
      if (active) setSnapshot(value);
    }).catch(() => { if (active) setError("Could not load the conversation."); });
    return () => { active = false; };
  }, [client]);

  const threadId = snapshot?.thread.id;
  useEffect(() => {
    if (!threadId) return;
    let active = true;
    const stop = client.subscribe(threadId, () => {
      void client.getSnapshot(threadId).then(value => {
        if (active) setSnapshot(value);
      }).catch(() => { if (active) setError("Could not update the conversation."); });
    });
    return () => { active = false; stop(); };
  }, [client, threadId]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = draft.trim();
    if (!message || sending) return;
    if (pending.current?.message !== message || pending.current?.threadId !== threadId) {
      pending.current = { message, threadId, requestId: crypto.randomUUID() };
    }
    const request = pending.current!;
    setSending(true);
    setError("");
    try {
      const saved = await client.sendMessage(request);
      pending.current = undefined;
      setDraft(text => text.trim() === message ? "" : text);
      setSnapshot(current => ({
        thread: saved.thread,
        before: current?.before ?? null,
        messages: [...(current?.messages.filter(item => item.id !== saved.message.id) ?? []), saved.message],
      }));
    } catch {
      setError("Could not send the message. Try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section aria-label="Support chat">
      <ul aria-live="polite">
        {snapshot?.messages.map(message => <li key={message.id}>{message.body}</li>)}
      </ul>
      {error && <p role="alert">{error}</p>}
      {snapshot?.thread.status === "archived" ? <p>This conversation is closed.</p> : (
        <form onSubmit={send}>
          <label>
            Message
            <textarea required maxLength={MAX_MESSAGE_LENGTH} value={draft}
              onChange={event => setDraft(event.target.value)} />
          </label>
          <button type="submit" disabled={sending}>Send</button>
        </form>
      )}
    </section>
  );
}
