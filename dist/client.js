import { generateGuestToken, HONEYPOT_FIELD, validateMessageBody } from "@fastchat/core";
export class FastChatClient {
    config;
    fetchImpl;
    tokenKey;
    getGuestTokenOverride;
    constructor(options) {
        this.config = options;
        // Bind to the global scope. A bare `fetch` reference invoked as a method
        // (this.fetchImpl(...)) throws "Illegal invocation" in browsers because
        // fetch requires its `this` to be the global object.
        this.fetchImpl = options.fetchImpl ?? fetch.bind(globalThis);
        this.tokenKey = `${options.storagePrefix}.token.v1`;
        this.getGuestTokenOverride = options.getGuestToken;
    }
    getStoredGuestToken() {
        return window.localStorage.getItem(this.tokenKey);
    }
    getOrCreateGuestToken() {
        if (this.getGuestTokenOverride)
            return this.getGuestTokenOverride();
        const existing = this.getStoredGuestToken();
        if (existing)
            return existing;
        const token = generateGuestToken();
        window.localStorage.setItem(this.tokenKey, token);
        return token;
    }
    /**
     * Fetches the caller's existing open thread for the configured site/channel,
     * or null when none exists. Unlike getOrCreateThread this never creates one.
     */
    async getOpenThread() {
        const params = new URLSearchParams({
            siteKey: this.config.siteKey,
            channelKey: this.config.channelKey,
        });
        return this.request(`/v1/conversations/thread?${params.toString()}`);
    }
    async getOrCreateThread(displayName, honeypot) {
        return this.request("/v1/conversations/thread", {
            method: "POST",
            body: JSON.stringify({
                siteKey: this.config.siteKey,
                channelKey: this.config.channelKey,
                displayName: displayName ?? null,
                [HONEYPOT_FIELD]: honeypot ?? "",
            }),
        });
    }
    async listMessages(threadId) {
        return this.request(`/v1/conversations/${encodeURIComponent(threadId)}/messages`);
    }
    async getThread(threadId) {
        return this.request(`/v1/conversations/${encodeURIComponent(threadId)}`);
    }
    async sendMessage(threadId, body, displayName, honeypot) {
        return this.request(`/v1/conversations/${encodeURIComponent(threadId)}/messages`, {
            method: "POST",
            body: JSON.stringify({
                body: validateMessageBody(body),
                displayName: displayName ?? null,
                [HONEYPOT_FIELD]: honeypot ?? "",
            }),
        });
    }
    async markRead(threadId) {
        return this.request(`/v1/conversations/${encodeURIComponent(threadId)}/read`, {
            method: "POST",
        });
    }
    async archive(threadId) {
        return this.request(`/v1/conversations/${encodeURIComponent(threadId)}/archive`, {
            method: "POST",
        });
    }
    async reopen(threadId) {
        return this.request(`/v1/conversations/${encodeURIComponent(threadId)}/reopen`, {
            method: "POST",
        });
    }
    async recordEvent(threadId, eventType) {
        return this.request(`/v1/conversations/${encodeURIComponent(threadId)}/events`, {
            method: "POST",
            body: JSON.stringify({ eventType }),
        });
    }
    async request(path, init = {}) {
        const token = this.getOrCreateGuestToken();
        const response = await this.fetchImpl(new URL(path, this.config.apiBaseUrl), {
            ...init,
            headers: {
                "content-type": "application/json",
                "x-fastchat-guest-token": token,
                ...init.headers,
            },
        });
        if (!response.ok) {
            const text = await response.text();
            throw new Error(text || `FastChat request failed with ${response.status}`);
        }
        return response.json();
    }
}
//# sourceMappingURL=client.js.map