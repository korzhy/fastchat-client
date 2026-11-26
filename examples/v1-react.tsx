import { useState, type FormEvent } from "react";
import { useFastChatConversation } from "@fastchat/widget/react";

export function SupportChat() {
  const [draft, setDraft] = useState("");
  // Use your v1 service origin and its registered keys.
  const chat = useFastChatConversation({
    apiBaseUrl: "https://chat.example.com",
    siteKey: "example-site",
    channelKey: "support",
    title: "Chat with us",
    emptyText: "Send a message and we'll reply here.",
    storagePrefix: "example.support",
  });

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.trim() || chat.status === "sending" || chat.status === "loading") return;

    try {
      await chat.sendMessage({ body: draft });
      setDraft((current) => current === draft ? "" : current);
    } catch {
      // The hook exposes the failure in chat.error.
    }
  }

  return (
    <section aria-label="Support chat">
      <ul aria-live="polite">
        {chat.messages.map((message) => <li key={message.id}>{message.body}</li>)}
      </ul>
      {chat.error && <p role="alert">{chat.error.message}</p>}
      {chat.thread?.status === "archived" ? <p>This conversation is closed.</p> : (
        <form onSubmit={send}>
          <label>
            Message
            <textarea value={draft} onChange={(event) => setDraft(event.target.value)} required />
          </label>
          <button type="submit" disabled={chat.status === "sending" || chat.status === "loading"}>
            Send
          </button>
        </form>
      )}
    </section>
  );
}
