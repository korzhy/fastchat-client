import { createFastChatWidget } from "./widget.js";
const currentScript = document.currentScript;
if (currentScript) {
    const apiBaseUrl = currentScript.dataset.apiBaseUrl ?? new URL(currentScript.src).origin;
    const siteKey = currentScript.dataset.siteKey;
    const channelKey = currentScript.dataset.channelKey;
    if (!siteKey || !channelKey) {
        console.error("FastChat widget requires data-site-key and data-channel-key");
    }
    else {
        const theme = currentScript.dataset.theme;
        createFastChatWidget({
            apiBaseUrl,
            siteKey,
            channelKey,
            title: currentScript.dataset.title ?? "Чат",
            emptyText: currentScript.dataset.emptyText ?? "Сообщений пока нет.",
            storagePrefix: currentScript.dataset.storagePrefix ?? `fastchat.${siteKey}.${channelKey}`,
            ...(theme ? { theme } : {}),
        });
    }
}
//# sourceMappingURL=embed.js.map