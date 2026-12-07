<img src="images/feychat-mark.svg" width="44" height="44" alt="">

# FeyChat

[Русский](README.ru.md) · [Questions and answers](FAQ.md) · [For developers](#for-developers)

FeyChat adds a support chat to your website. Visitors can ask a question right on the page, and you can reply from the FeyChat dashboard or Telegram. One account can manage several websites and invite teammates to answer messages.

**[Create an account](https://feychat.online/sign-up)** · [Sign in](https://feychat.online/app) · [FeyChat in English](https://feychat.online/) · [FeyChat по-русски](https://feychat.ru/)

![A visitor asks about picking up an order and receives a reply in the website chat](images/widget-en.png)

## Put the chat on your website

You need access to a site template or a custom-code block that runs JavaScript on the published page. The dashboard and message storage are hosted by FeyChat.

1. **Add your website.** Sign in with an email code or Google. Enter the address visitors see after the page opens, including `www` or a subdomain when present.
2. **Copy the installation code.** In **Websites → Install and website settings**, select **Ready-to-use widget**. Paste the script before the closing `</body>` tag or in your platform’s custom-code area and publish the change.
3. **Confirm it works.** Open the published page and check for **Widget detected** in the dashboard. Send yourself a message from the website. Open **Conversations** and reply (press `Enter` to send, `Shift+Enter` for a new line). The answer appears in the visitor’s chat.

![The Websites tab shows the widget status, installation code, and website address settings](images/install-en.png)

![A sample visitor conversation in the FeyChat dashboard](images/inbox-en.png)

If the chat is missing, compare the browser address with the site settings. Check that your changes are published and that the page can run JavaScript. [Installation troubleshooting](FAQ.md#why-doesnt-the-chat-load)

## Reply in Telegram

1. Open the website’s **Telegram** settings. Select **Shared FeyChat bot** and click **Create connection link**. If you already have a dedicated bot, select **Your own bot** and enter its BotFather token in the dashboard.
2. Open the link for a **private chat** or a **group**, then start the bot or add it to the group. Return to the dashboard and click **Confirm** next to the chat you selected.
3. Choose **Mode for new conversations**: reply directly to notifications, or enable **One topic per conversation** in a private group with topics enabled (or bot private chats with topics). FeyChat sends your answers back to the matching website conversation.

![The test website’s Telegram connection, topic mode setting, and a delivered notification in the FeyChat dashboard](images/telegram-delivery-en.png)

The screenshots use a sample website and fictional conversations.

## Choose how much to customize

| What you want | What to use |
| --- | --- |
| Configure theme (light, dark, or match device), color, contrast, header title visibility, rounded corners, launcher style, offsets, and welcome message across all websites | The dashboard’s **Widget** tab with live preview and per-site preview switcher. Individual sites can override specific settings in **Websites → Appearance for this website**. |
| Use your own markup, styles, and chat button | **Your own HTML and CSS** in **Websites**. Keep the supplied `data-fc-*` attributes. [Template example](examples/v2-template.html) |
| Open the widget from a page button, prefill a draft, or display unread messages | [Widget JavaScript API](WIDGET.md). The visitor decides whether to send the draft. |
| Build your own conversation UI in React, Vue, or plain JavaScript | [Browser SDK](#for-developers). It handles the guest session and messages while your app renders the interface. |

![The Widget tab shows workspace-wide appearance controls and a live preview](images/customize-en.png)

## Questions and answers

- **Do I need this GitHub package?** For a ready-to-use or HTML/CSS widget, copy the code from the dashboard. The npm command is for teams building their own conversation interface.
- **Can colleagues reply?** A workspace owner can create an invitation in **Team**. Invitees sign in using the email address specified in the invitation. The owner controls website and Telegram settings.
- **Do visitors need an account?** They can write directly. FeyChat uses browser storage to recognize a returning visitor on the same website. Clearing it or switching to another browser can start a new conversation.
- **Which FeyChat domain should I use?** [feychat.online](https://feychat.online/) is in English and [feychat.ru](https://feychat.ru/) is in Russian. Both use the same account. Each domain keeps its own sign-in session.
- **How do I turn the chat off?** Remove the installation code from your site. Disconnect Telegram in the website settings to stop forwarding new messages to the group or private chat.

[More answers](FAQ.md) · [Privacy](https://feychat.online/privacy) · [Terms](https://feychat.online/terms) · [Contact support](mailto:support@feychat.ru)

## For developers

Install the ESM package from GitHub if you render the entire conversation yourself. The package includes TypeScript declarations and targets projects built with Node.js 20 or later. Add the exact address of your application in the dashboard and use its public widget key.

```sh
npm install github:korzhy/fastchat-client#sdk-v2.0.0
```

```ts
import { FeyChatClient } from "@feychat/client";

const client = new FeyChatClient({
  origin: "https://feychat.online",
  widgetKey: "00000000-0000-0000-0000-000000000000",
});

const snapshot = await client.getSnapshot();
```

Use one client per widget key. Your app controls layout, focus, and error messages. The SDK handles guest sessions, history, sends, and updates. The public widget key belongs in browser code. Keep operator credentials, Telegram tokens, and visitor session tokens out of logs.

[React example](examples/v2-react.tsx) · [Client API](SDK.md) · [Widget JavaScript API](WIDGET.md)

### Build the SDK from source

```sh
npm ci
npm run build
```

The browser client is [MIT-licensed](LICENSE).
