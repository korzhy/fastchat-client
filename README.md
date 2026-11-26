# FastChat Client SDK

[Русский](README.ru.md) · [FAQ](FAQ.md) · [FeyChat in English](https://feychat.online/) · [FeyChat на русском](https://feychat.ru/)

FeyChat is a hosted chat for website visitors. The public SDK in this repository contains JavaScript and TypeScript packages for **FastChat v1** integrations. It is useful when your site already uses the v1 API and you need to maintain its visitor chat or build your own interface around that API.

## Choose how to connect

| What you need | Where to start |
| --- | --- |
| Add a chat to a new website, including WordPress or a site builder that accepts custom JavaScript | Copy the installation script from the [FeyChat dashboard](https://feychat.online/app). |
| Use your own markup and CSS on a new site | Select the HTML/CSS template in the dashboard. Start with the [template example](examples/v2-template.html). |
| Maintain a site that already uses FastChat v1 | Keep your registered `siteKey` and `channelKey` and use the [v1 packages](#fastchat-v1-packages) below. |

## Connect a new site to FeyChat

1. [Create an account](https://feychat.online/sign-up) or [sign in](https://feychat.online/app).
2. Add the address visitors use, including the scheme and any subdomain. In **Websites**, open the installation instructions and copy the script for that site.
3. Paste the script into your website template or a custom code area that runs JavaScript, typically before `</body>`. Open the published page, send a test message and reply from the dashboard. Connect Telegram for that site if you want to receive and reply to messages there.

A v2 installation uses a `data-widget-key` and the `/v2/widget.js` file. The dashboard generates the actual key. The all-zero value below is a placeholder.

```html
<script src="https://feychat.online/v2/widget.js"
        data-widget-key="00000000-0000-0000-0000-000000000000"
        defer></script>
```

The standard widget isolates its styles. In template mode your site supplies the HTML and CSS. The script attaches to the elements marked `data-fc-*`. Match `data-root` to the ID of your chat container. [Template example](examples/v2-template.html)

## FastChat v1 packages

Each distribution tag points to a built package with its own `package.json`. Use the tag that matches the package you want in an existing v1 integration.

| Package | Git tag | Use |
| --- | --- | --- |
| `@fastchat/widget` | [`widget-v0.1.0`](https://github.com/korzhy/fastchat-client/tree/widget-v0.1.0) | `FastChatClient` for your own UI, a browser widget, and a React hook at `@fastchat/widget/react`. |
| `@fastchat/admin-kit` | [`admin-kit-v0.1.0`](https://github.com/korzhy/fastchat-client/tree/admin-kit-v0.1.0) | A v1 admin client, React Query hooks, and an operator console. |
| `@fastchat/core` | [`core-v0.1.0`](https://github.com/korzhy/fastchat-client/tree/core-v0.1.0) | Shared types and helpers. The other packages already depend on it. |

```sh
npm install github:korzhy/fastchat-client#widget-v0.1.0
# Only for a custom v1 operator interface
npm install github:korzhy/fastchat-client#admin-kit-v0.1.0
```

Use a GitHub-capable CI environment and commit your package manager lockfile. The widget declares React 18 or 19 as a peer. The admin kit also requires TanStack React Query 5.

For a v1 script embed, use the `/widget.js` URL and registered site and channel keys supplied by your v1 service operator. In a custom app, use the same configuration with `FastChatClient` or `useFastChatConversation`. The API base URL is the v1 service origin. The public tags use `/v1` routes and take `siteKey` and `channelKey`. The v2 widget key belongs in the hosted script above. [v1 script example](examples/v1-embed.html) · [v1 React example](examples/v1-react.tsx) · [Integration FAQ](FAQ.md)

Keep privileged admin credentials on a server. A browser-based v1 operator console should call an authenticated proxy that verifies the operator and limits the allowed sites and channels before forwarding requests.

## Work on the SDK

Clone `main` to edit and build the client source. The workspace requires Node.js 20 or later and npm.

```sh
npm ci
npm run build
npm run typecheck
```

[MIT license](LICENSE) · [Support](mailto:support@feychat.ru)
