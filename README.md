# FeyChat Client SDK

[Русский](README.ru.md) · [FAQ](FAQ.md) · [FeyChat in English](https://feychat.online/) · [FeyChat in Russian](https://feychat.ru/)

FeyChat adds a support chat to a website. Visitors write on the site and operators reply from the FeyChat dashboard or a connected Telegram chat.

## Choose an integration

| What you want | What to use |
| --- | --- |
| Install a ready-to-use chat | Copy the script from the [FeyChat dashboard](https://feychat.online/app). |
| Design the same chat with your own HTML and CSS | Choose **Your own HTML and CSS** in the dashboard and keep the required data attributes. [Template example](examples/v2-template.html) |
| Open the installed widget from site code, set a draft, or show an unread count | Use the [widget JavaScript API](WIDGET.md). |
| Render the entire conversation in your React, Vue, or plain JavaScript application | Use the TypeScript client described below. |

## Install the TypeScript client

```sh
npm install github:korzhy/fastchat-client#sdk-v2.0.0
```

The package is ESM and includes TypeScript declarations. Use Node.js 20 or later to build your project. The browser needs access to the FeyChat origin. In the dashboard, add the origin where visitors actually open your app and copy that website’s widget key.

```ts
import { FeyChatClient } from "@feychat/client";

const client = new FeyChatClient({
  origin: "https://feychat.online",
  widgetKey: "00000000-0000-0000-0000-000000000000",
});

const snapshot = await client.getSnapshot();
const lastMessage = snapshot?.messages.at(-1);
```

Replace the all-zero value with the widget key from the dashboard. Calls run in the visitor’s browser. Instantiate one client per widget key. The SDK stores the guest session in the browser, reads messages, sends messages, and can subscribe to conversation changes. Your application owns layout, interaction, focus, validation messages, and how it renders message text.

[React example](examples/v2-react.tsx) · [Client API](SDK.md) · [Troubleshooting](FAQ.md)

## Build from source

```sh
npm ci
npm run build
```

The source package uses the same guest client as the hosted v2 widget. This repository provides the browser client under MIT. [License](LICENSE) · [FeyChat support](mailto:support@feychat.ru)
