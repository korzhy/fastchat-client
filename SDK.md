# Browser client API

[English overview](README.md) · [Русский](SDK.ru.md)

Create a `FeyChatClient({ widgetKey, origin })` in the browser. For a first message you can call `sendMessage({ message })` directly. It creates a guest conversation if there is no open one.

| Method | Purpose |
| --- | --- |
| `getConfig()`, `ready()` | Load the widget title, color and side (plus full widget appearance settings at runtime). Call `ready()` after your interface mounts to record a successful installation in the dashboard. |
| `getSnapshot(threadId?, before?)` | Get conversation, latest message page, and an older-page cursor. Without a thread ID, it selects the current conversation. Returns null for a guest who has never sent a message or opened a thread. |
| `getHistory(before?)` | List a page of conversations for the same guest. Pass the last conversation ID as the next cursor. |
| `getOpenThread()`, `openThread()` | Find the current open conversation, or create one if needed. |
| `getMessages(threadId)` | Get the complete conversation in chronological order. Use separate snapshot pages in large histories. |
| `sendMessage({ message, threadId?, requestId?, displayName? })` | Send a message of up to 3,300 characters. Returns the thread, saved message and `inserted` flag. |
| `markRead(threadId, through?)` | Mark up to the specified message ID as read. Without a boundary, it uses the latest message. |
| `archiveThread(threadId)`, `reopenThread(threadId)` | Close or reopen a guest conversation, subject to the service’s rules. |
| `subscribe(threadId, onChange)` | Call your function when the conversation may have changed. Fetch a fresh snapshot in the callback. Call the returned function when leaving the view. |

Treat thread and message IDs as strings. Keep the same `requestId` for retries of a single user action. Generate it before the first call with `crypto.randomUUID()`. Generate a fresh ID for the next user action. `ApiError.status` carries the HTTP status for a service error. Your application decides when to show the error and offer a retry.

The client uses local browser storage by default. Use `legacyStorageKey` to read a previous installation’s guest token or `guestToken` to pass an existing one. The old token must belong to the same migrated FeyChat site. A guest token grants access to that visitor’s conversations and belongs in the visitor’s browser. Keep it out of logs and analytics.

[React example](examples/v2-react.tsx) · [Widget API](WIDGET.md) · [FAQ](FAQ.md)
