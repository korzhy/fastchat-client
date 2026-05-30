# FastChat Client SDK

Client packages for [FastChat](https://github.com) — a hosted conversation
service. These are the **frontend** building blocks; they talk to a FastChat
backend over HTTPS and contain no server code or credentials.

| Package | Purpose |
| --- | --- |
| `@fastchat/core` | Shared types, validation, token helpers |
| `@fastchat/widget` | Headless client, embeddable widget, React hook |
| `@fastchat/admin-kit` | Typed admin client, React Query hooks, operator console |

## Install

The packages are distributed as git tags:

```bash
npm install github:korzhy/fastchat-client#widget-v0.1.0
npm install github:korzhy/fastchat-client#admin-kit-v0.1.0
```

`@fastchat/widget` peers on React 18/19; `@fastchat/admin-kit` also peers on
`@tanstack/react-query`. Installing a package pulls its `@fastchat/core`
dependency from the matching tag automatically.

## Quick start

### Script embed (any HTML / CMS)

```html
<script src="https://<your-fastchat-host>/widget.js"
  data-api-base-url="https://<your-fastchat-host>"
  data-site-key="your-site"
  data-channel-key="support"
  data-title="Chat with us">
</script>
```

### React

```tsx
import { useFastChatConversation } from "@fastchat/widget/react";

const chat = useFastChatConversation({
  apiBaseUrl: "https://<your-fastchat-host>",
  siteKey: "your-site",
  channelKey: "support",
  title: "Chat with us",
  emptyText: "Send a message and we'll reply here.",
  storagePrefix: "yoursite.support",
});
```

## How access works

A site only works once its `site_key` is registered on the FastChat backend and
the calling browser origin is allow-listed there. The client packages grant no
access on their own — an unregistered `site_key` returns `404`, and a
non-allow-listed origin returns `403`. To onboard a site, contact the operator
of the FastChat instance you are connecting to.

## License

MIT
