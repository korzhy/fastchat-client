import { HONEYPOT_FIELD } from "@fastchat/core";
import { FastChatClient } from "./client.js";
export function createFastChatWidget(config) {
    const client = new FastChatClient(config);
    const root = document.createElement("div");
    root.className = `fc-widget ${config.theme ?? ""}`.trim();
    let isOpen = false;
    let thread = null;
    let pollTimer;
    root.innerHTML = `
    <button class="fc-launcher" type="button" aria-label="${escapeHtml(config.title)}">?</button>
    <section class="fc-panel" hidden>
      <header class="fc-header">
        <strong>${escapeHtml(config.title)}</strong>
        <button class="fc-close" type="button" aria-label="Close">×</button>
      </header>
      <div class="fc-messages" aria-live="polite">${escapeHtml(config.emptyText)}</div>
      <div class="fc-ended" hidden>Диалог завершен администратором. Отправка сообщений недоступна.</div>
      <form class="fc-form">
        <input
          class="fc-hp"
          type="text"
          name="${HONEYPOT_FIELD}"
          tabindex="-1"
          autocomplete="off"
          aria-hidden="true"
        />
        <textarea class="fc-input" name="fc-message" aria-label="${escapeHtml(config.title)}" maxlength="4000" placeholder="Напишите сообщение..."></textarea>
        <button class="fc-submit" type="submit">Отправить</button>
      </form>
    </section>
  `;
    injectStyles();
    document.body.appendChild(root);
    const launcher = root.querySelector(".fc-launcher");
    const panel = root.querySelector(".fc-panel");
    const closeButton = root.querySelector(".fc-close");
    const messagesEl = root.querySelector(".fc-messages");
    const endedEl = root.querySelector(".fc-ended");
    const form = root.querySelector(".fc-form");
    const input = root.querySelector(".fc-input");
    const honeypot = root.querySelector(".fc-hp");
    if (!launcher || !panel || !closeButton || !messagesEl || !endedEl || !form || !input || !honeypot) {
        throw new Error("FastChat widget failed to initialize");
    }
    const syncArchivedState = () => {
        const isAdminArchived = thread?.status === "archived" && thread.metadata?.reopen_allowed === false;
        endedEl.hidden = !isAdminArchived;
        form.hidden = Boolean(isAdminArchived);
        input.disabled = Boolean(isAdminArchived);
    };
    const refreshThread = async () => {
        if (!thread)
            return;
        thread = await client.getThread(thread.id);
        syncArchivedState();
    };
    const loadMessages = async () => {
        if (!thread)
            return;
        const messages = await client.listMessages(thread.id);
        renderMessages(messagesEl, messages, config.emptyText);
        await client.markRead(thread.id);
    };
    const ensureThread = async (honeypotValue) => {
        thread ??= await client.getOrCreateThread(null, honeypotValue);
        syncArchivedState();
        await loadMessages();
    };
    const startPolling = () => {
        window.clearInterval(pollTimer);
        pollTimer = window.setInterval(() => {
            if (thread)
                void refreshThread().then(loadMessages);
        }, 10000);
    };
    const open = () => {
        isOpen = true;
        panel.hidden = false;
        launcher.hidden = true;
        void ensureThread().then(startPolling);
        input.focus();
    };
    const close = () => {
        isOpen = false;
        panel.hidden = true;
        launcher.hidden = false;
        if (thread)
            void client.recordEvent(thread.id, "user_closed");
    };
    launcher.addEventListener("click", open);
    closeButton.addEventListener("click", close);
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const body = input.value.trim();
        if (!body)
            return;
        const honeypotValue = honeypot.value;
        input.value = "";
        void ensureThread(honeypotValue)
            .then(async () => {
            if (!thread)
                return;
            if (thread.status === "archived")
                return;
            await client.sendMessage(thread.id, body, null, honeypotValue);
            await loadMessages();
        })
            .catch((error) => {
            input.value = body;
            console.error("FastChat send failed:", error);
        });
    });
    input.addEventListener("keydown", (event) => {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            form.requestSubmit();
        }
    });
    if (client.getStoredGuestToken()) {
        void ensureThread().then(() => {
            if (!isOpen)
                startPolling();
        });
    }
    return {
        open,
        close,
        destroy() {
            window.clearInterval(pollTimer);
            root.remove();
        },
    };
}
function renderMessages(root, messages, emptyText) {
    if (messages.length === 0) {
        root.textContent = emptyText;
        return;
    }
    root.innerHTML = messages
        .map((message) => `
        <article class="fc-message fc-message-${message.sender_role}">
          <div>${escapeHtml(message.body)}</div>
        </article>
      `)
        .join("");
    root.scrollTop = root.scrollHeight;
}
function injectStyles() {
    if (document.getElementById("fastchat-widget-style"))
        return;
    const style = document.createElement("style");
    style.id = "fastchat-widget-style";
    style.textContent = `
    .fc-widget{position:fixed;right:24px;bottom:24px;z-index:2147483000;font-family:system-ui,sans-serif}
    .fc-launcher{width:56px;height:56px;border-radius:999px;border:0;background:#247a63;color:white;font-size:24px;cursor:pointer}
    .fc-panel{width:min(380px,calc(100vw - 32px));height:min(560px,calc(100vh - 48px));background:white;border:1px solid #ddd;border-radius:12px;box-shadow:0 20px 60px #0002;overflow:hidden}
    .fc-header{display:flex;align-items:center;justify-content:space-between;padding:16px;border-bottom:1px solid #eee}
    .fc-close{border:0;background:transparent;font-size:26px;cursor:pointer}
    .fc-messages{height:360px;max-height:calc(100vh - 210px);overflow:auto;padding:16px;color:#34302d}
    .fc-ended{border-top:1px solid #eee;background:#f4f1ed;color:#6d625a;padding:12px 16px;font-size:14px}
    .fc-message{margin:0 0 10px;padding:10px 12px;border-radius:10px;max-width:82%}
    .fc-message-guest{margin-left:auto;background:#e0f1ec}
    .fc-message-admin{background:#f4f1ed}
    .fc-form{display:grid;gap:10px;padding:12px;border-top:1px solid #eee}
    .fc-input{min-height:72px;resize:vertical;padding:10px;border:1px solid #ddd;border-radius:8px;font:inherit}
    .fc-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0;pointer-events:none}
    .fc-submit{justify-self:end;border:0;border-radius:8px;background:#247a63;color:white;padding:10px 14px;font-weight:700;cursor:pointer}
  `;
    document.head.appendChild(style);
}
function escapeHtml(value) {
    return value.replace(/[&<>"']/g, (char) => {
        const map = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;",
        };
        return map[char] ?? char;
    });
}
//# sourceMappingURL=widget.js.map