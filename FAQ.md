# FeyChat FAQ

[Русский](FAQ.ru.md) · [SDK overview](README.md) · [FeyChat in English](https://feychat.online/) · [FeyChat in Russian](https://feychat.ru/)

## Which FeyChat address should I use?

Both sites use the same account. Choose the language you prefer. Sign-in sessions are stored separately in your browser. [English dashboard](https://feychat.online/app) · [Russian dashboard](https://feychat.ru/app)

## Do I need npm or GitHub to add a chat?

Copy the script from the dashboard into a place that runs JavaScript on the published site. For WordPress or a site builder, use a theme template or the platform’s custom code settings. The Git package is for building a custom conversation UI.

## Can I use my own HTML, CSS, and launcher?

Choose the dashboard’s HTML/CSS mode and keep its required data attributes. Use the JavaScript API to open it from other buttons or prefill a draft. The visitor sends the final text. [Template](examples/v2-template.html) · [Widget API](WIDGET.md)

## Why doesn’t the chat load?

Check the published HTML and the browser Network tab. Confirm the script loaded, the widget key is from the dashboard, and the exact origin of the page is configured. In template mode, match data-root to the container ID. If CSP blocks requests, allow the FeyChat origin for scripts, the default stylesheet, and HTTPS/WSS connections in the relevant directives.

## What do 403, 404 and 429 mean?

For 403, check the configured origin, widget key, and guest session. The root domain, www, and a preview host are separate origins. For 404, check the script and API version. For 429, wait before retrying and check for duplicate scripts or overlapping polling.

## Can I put the widget key in browser code?

Yes. The widget key identifies the website and is meant for its installation code. Store operator credentials and Telegram bot tokens separately. A visitor’s guest token grants access to their chats. Keep it out of logs and analytics.

## Why did the conversation restart?

The browser stores a guest session for the website origin. Clearing storage, switching profiles, or visiting a different origin can start a new session. When migrating an existing site to the SDK, check the old guest token against the same FeyChat site before releasing. [Client API](SDK.md)

## Where do operators reply?

Open **Conversations** in the dashboard. To use Telegram, pair the intended chat under the website’s Telegram settings. Reply to the notification in Telegram and check the answer in the visitor’s chat. If notifications stop, inspect the site’s connection and delivery status.

## What if a message fails to send?

A new message can contain up to 3,300 characters. On a network error, keep the draft. Pass the same request ID when retrying a single send, so a lost response doesn’t create a duplicate message. [Client API](SDK.md)

## Does GitHub include the server?

This package contains the MIT-licensed browser client. Registration, the dashboard, message storage and Telegram delivery run on FeyChat. [Terms](https://feychat.online/terms) · [Privacy](https://feychat.online/privacy)

## Where can I get help?

For account and installation support, email FeyChat. For a reproducible problem in the package, open a GitHub issue with the version, browser, error and a sample with placeholder data. [Support](mailto:support@feychat.ru) · [GitHub Issues](https://github.com/korzhy/fastchat-client/issues)
