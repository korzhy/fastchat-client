# FastChat and FeyChat FAQ

[Русский](FAQ.ru.md) · [SDK overview](README.md) · [FeyChat in English](https://feychat.online/) · [FeyChat на русском](https://feychat.ru/)

## Which FeyChat domain should I use?

Both domains lead to the same service and account. Choose the dashboard language you prefer. Your browser may ask you to sign in again when you switch domains. Copy the installation code from the dashboard for the exact website you want to connect. [English sign-up](https://feychat.online/sign-up) · [English dashboard](https://feychat.online/app) · [Russian sign-up](https://feychat.ru/sign-up) · [Russian dashboard](https://feychat.ru/app)

## Which integration should I use?

**For a new website**, [open the FeyChat dashboard](https://feychat.online/app), register your site and copy its installation code. The default chat comes with its own appearance. The dashboard also offers an HTML/CSS template for sites that provide their own markup.

**For an existing FastChat v1 integration**, keep using the pinned public SDK tag if you maintain a custom chat or operator interface against a v1 backend. The [SDK overview](README.md#fastchat-v1-packages) lists the packages. The v2 widget uses its own protocol and site key. When moving an existing application, plan the change of interface, credentials and history with your operator.

## Can I use this on WordPress, a site builder, or React?

You need permission to add JavaScript to the published page. Insert the v2 script into the theme, shared layout or custom code area. In a React or Next.js app, put it in a client-side layout that remains mounted across page changes. Mount it once per intended widget. With your own HTML/CSS template, leave the chat's message list and controls for the FeyChat script to manage.

If your platform strips scripts from regular text blocks, look for its theme or custom code settings. The npm packages are useful for maintaining a v1 app with a build pipeline. The v2 script works in apps with or without npm.

## Can I change how the chat looks?

In **Websites → Install the chat**, choose **Ready-to-use widget** for the built-in layout. You can adjust its title, color and side in the dashboard. It also exposes CSS variables and parts for theming. Choose **Your own HTML and CSS** if you want to edit the structure in your site's template. Keep the `data-fc-*` attributes so that the script can find and wire up the controls. [Template example](examples/v2-template.html)

## Which URL and keys do I need?

| Integration | Values |
| --- | --- |
| FeyChat v2 | Use the generated `/v2/widget.js` script and `data-widget-key` from the dashboard. |
| FastChat v1 | Ask the v1 operator for the API origin, registered site key and channel key. The script embed uses `/widget.js` and `data-site-key` + `data-channel-key`. The npm SDK takes `apiBaseUrl`, `siteKey` and `channelKey`. |

The site key used in visitor markup is visible to browsers. Store account credentials, admin tokens and Telegram bot tokens separately.

## What if the launcher is missing after installation?

1. Check the published page in a fresh tab. Confirm its HTML contains the script and DevTools Network shows that the script loaded.
2. Verify the file path and key belong to the same version. Check browser Console and Network for a failed widget configuration request.
3. In template mode, confirm `data-root` matches the container ID exactly. Compare your `data-fc-*` fields with the [working markup pattern](examples/v2-template.html).
4. If the browser reports Content Security Policy, allow scripts and HTTP connections to the FeyChat origin used in your snippet. The standard v2 widget also loads its stylesheet from that origin. With WebSockets enabled, allow the corresponding `wss://` origin in `connect-src`. Keep the rest of your policy in place.

## What do 401, 403, 404 and 429 mean?

| Response | What to check first |
| --- | --- |
| `401` on a signed-in operation | Sign in again in the app you are using. For a custom v1 operator app, check its session and proxy. |
| `403` on a visitor request | Check the exact origin registered for the widget and the visitor session when opening a specific thread. `https://example.com`, `https://www.example.com` and a staging or localhost URL are separate addresses. Include the port if it appears in your URL and register your development origin where supported. |
| `404` | Check the endpoint version. Ask your v1 service operator to check the registered site and channel. For v2 copy a fresh snippet from the correct site in the dashboard. |
| `429` | Wait before retrying. In a custom integration check that the page mounts once and that polling or retries are spaced out. |

## Where can I see and reply to messages?

In FeyChat v2, open **Conversations** in the dashboard and select the right workspace or site. The site owner can invite an operator. To use Telegram, open **Sites → Telegram** for that site. Generate a link, start the bot in the chosen chat, then confirm the connection in FeyChat. Send a test message through the widget. Use Telegram's **Reply** action on the notification so the response goes to the correct conversation.

If a message appears in the dashboard and Telegram stays quiet, check whether Telegram is active on that specific site, which chat was confirmed and the delivery status shown in the dashboard. [Open FeyChat](https://feychat.online/app)

## Why did my browser open a fresh conversation?

A visitor is identified by a token stored in the browser for the website's origin. Clearing site storage, switching browsers or profiles, or switching to another origin can change the identity. In v1 the default token key is `${storagePrefix}.token.v1`. When maintaining an existing v1 client, keep that prefix stable if visitors should return to the same conversation. Treat changes of backend, site key or protocol as migrations. The token and the Git installation alone do not move conversations.

## How long can a message be?

The hosted FeyChat v2 limit is **3,300** characters per new message. The published v1 client validates up to **4,000** after trimming. Match the counter in your own interface to the service receiving messages.

## Which v1 package should I install?

- `@fastchat/widget` supplies `FastChatClient` for your own UI and `useFastChatConversation` in `@fastchat/widget/react`. The hook manages chat state and polling. The widget package declares React 18 or 19 as a peer.
- `@fastchat/admin-kit` supplies the v1 operator client, React Query hooks and the operator console in `@fastchat/admin-kit/console`. It requires React 18 or 19 and TanStack React Query 5.
- `@fastchat/core` supplies shared types and helpers. The two packages above install their matching core dependency. Add core directly if your application imports it directly.

Install the published package tag using the command in the [SDK overview](README.md#fastchat-v1-packages). Each tag has the built package at its root. If install reports a Git or SSH error, check that the machine can reach GitHub. Use the organization's permitted access method for public GitHub repositories. Cloning `main` is for editing the workspace and building its sources.

## How do I secure a v1 operator integration?

Use the operator's session to call a same-origin server proxy, or run the admin client on the server. The proxy must authenticate the operator and authorize each site's and channel's operations before forwarding them. Put backend credentials in the server's secret storage. Keep them out of browser code, bundles, repository commits and example snippets. For v2, use the [hosted dashboard](https://feychat.online/app).

## Can I host the full service from this Git repository?

The repository contains the MIT-licensed v1 client SDK. It needs a reachable and configured v1 backend. Account registration, message storage, the v2 dashboard and Telegram delivery are provided by the running FeyChat service. Start with the [hosted service](https://feychat.online/) if you need those features. [FeyChat privacy policy](https://feychat.online/privacy) · [Service terms](https://feychat.online/terms) · [SDK license](LICENSE)

## Where should I ask for help?

For account or widget installation questions, contact [FeyChat support](mailto:support@feychat.ru). For a reproducible issue in a public SDK tag, use [GitHub Issues](https://github.com/korzhy/fastchat-client/issues). Include the tag, the integration mode, what you tried and the HTTP status or browser error. Use a minimal example with placeholder credentials and test messages.
