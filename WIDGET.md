# JavaScript API for an installed widget

Install the script from the dashboard. Both the default widget and your HTML/CSS template support the same API. The page receives a `feychat:ready` event with `event.detail.key` and `event.detail.widget`; if the widget has already started, call `window.FeyChat?.getWidget(key)`. `window.FeyChat.version` is 2.

| Method | Result |
| --- | --- |
| `open({ draft })` | Opens and focuses the window. An optional draft fills an empty editor. |
| `close()` | Closes the window and returns focus to its launcher. |
| `setDraft(text)` | Returns true when it fills the empty field. Existing text is kept. |
| `getUnreadCount()` | Counts unread operator replies in the current conversation. |
| `subscribe(type, listener)` | Subscribes to an event and returns an unsubscribe function. |

The visitor edits and sends the draft. Event names are `open`, `close`, `message:sent`, `message:received`, and `unread:change`. Message events give `threadId` and `messageId`. The sent event follows successful server acknowledgement. Received events report replies observed while the widget runs. Unread events give `count`, and existing unread replies are available via the getter.

[Complete install example](examples/v2-widget-api.html) · [Русский](WIDGET.ru.md)
