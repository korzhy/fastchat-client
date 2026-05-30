export class FastChatAdminClient {
    apiBaseUrl;
    adminToken;
    getAdminToken;
    pathPrefix;
    headers;
    fetchImpl;
    constructor(options) {
        this.apiBaseUrl = options.apiBaseUrl.replace(/\/$/, "");
        this.adminToken = options.adminToken;
        this.getAdminToken = options.getAdminToken;
        this.pathPrefix = options.pathPrefix ?? "/v1/admin";
        this.headers = options.headers;
        this.fetchImpl = options.fetchImpl ?? fetch;
    }
    listConversations(options) {
        const params = new URLSearchParams({
            siteKey: options.siteKey,
            channelKey: options.channelKey,
            status: options.status ?? "open",
            limit: String(options.limit ?? 50),
        });
        return this.request(`/conversations?${params.toString()}`);
    }
    listMessages(threadId) {
        return this.request(`/conversations/${encodeURIComponent(threadId)}/messages`);
    }
    sendMessage(threadId, body, adminDisplayName) {
        return this.request(`/conversations/${encodeURIComponent(threadId)}/messages`, {
            method: "POST",
            body: JSON.stringify({ body, adminDisplayName }),
        });
    }
    markRead(threadId) {
        return this.request(`/conversations/${encodeURIComponent(threadId)}/read`, { method: "POST" });
    }
    archive(threadId) {
        return this.request(`/conversations/${encodeURIComponent(threadId)}/archive`, { method: "POST" });
    }
    reopen(threadId) {
        return this.request(`/conversations/${encodeURIComponent(threadId)}/reopen`, { method: "POST" });
    }
    async resolveHeaders(initHeaders) {
        const headers = new Headers({ "content-type": "application/json" });
        const configuredHeaders = typeof this.headers === "function" ? await this.headers() : this.headers;
        if (configuredHeaders) {
            new Headers(configuredHeaders).forEach((value, key) => headers.set(key, value));
        }
        const token = this.adminToken ?? await this.getAdminToken?.();
        if (token)
            headers.set("authorization", `Bearer ${token}`);
        if (initHeaders) {
            new Headers(initHeaders).forEach((value, key) => headers.set(key, value));
        }
        return headers;
    }
    async request(path, init = {}) {
        const response = await this.fetchImpl(new URL(`${this.pathPrefix}${path}`, this.apiBaseUrl), {
            ...init,
            headers: await this.resolveHeaders(init.headers),
        });
        if (!response.ok) {
            const text = await response.text();
            throw new Error(text || `FastChat admin request failed with ${response.status}`);
        }
        return response.json();
    }
}
//# sourceMappingURL=client.js.map