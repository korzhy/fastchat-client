import type { ConversationMessage, ConversationThread, FastChatPublicConfig } from "@fastchat/core";
import { generateGuestToken, HONEYPOT_FIELD, validateMessageBody } from "@fastchat/core";

export interface FastChatClientOptions extends FastChatPublicConfig {
  fetchImpl?: typeof fetch;
  /**
   * Optional override for guest-token retrieval. When provided, the client uses
   * this instead of its built-in localStorage management. Useful for host apps
   * (e.g. an existing site) that already store the guest token under their own
   * key and need the client to reuse it rather than mint a new one.
   */
  getGuestToken?: () => string;
}

export class FastChatClient {
  private readonly config: FastChatPublicConfig;
  private readonly fetchImpl: typeof fetch;
  private readonly tokenKey: string;
  private readonly getGuestTokenOverride: (() => string) | undefined;

  constructor(options: FastChatClientOptions) {
    this.config = options;
    // Bind to the global scope. A bare `fetch` reference invoked as a method
    // (this.fetchImpl(...)) throws "Illegal invocation" in browsers because
    // fetch requires its `this` to be the global object.
    this.fetchImpl = options.fetchImpl ?? fetch.bind(globalThis);
    this.tokenKey = `${options.storagePrefix}.token.v1`;
    this.getGuestTokenOverride = options.getGuestToken;
  }

  getStoredGuestToken(): string | null {
    return window.localStorage.getItem(this.tokenKey);
  }

  getOrCreateGuestToken(): string {
    if (this.getGuestTokenOverride) return this.getGuestTokenOverride();

    const existing = this.getStoredGuestToken();
    if (existing) return existing;

    const token = generateGuestToken();
    window.localStorage.setItem(this.tokenKey, token);
    return token;
  }

  /**
   * Fetches the caller's existing open thread for the configured site/channel,
   * or null when none exists. Unlike getOrCreateThread this never creates one.
   */
  async getOpenThread(): Promise<ConversationThread | null> {
    const params = new URLSearchParams({
      siteKey: this.config.siteKey,
      channelKey: this.config.channelKey,
    });
    return this.request<ConversationThread | null>(`/v1/conversations/thread?${params.toString()}`);
  }

  async getOrCreateThread(displayName?: string | null, honeypot?: string): Promise<ConversationThread> {
    return this.request<ConversationThread>("/v1/conversations/thread", {
      method: "POST",
      body: JSON.stringify({
        siteKey: this.config.siteKey,
        channelKey: this.config.channelKey,
        displayName: displayName ?? null,
        [HONEYPOT_FIELD]: honeypot ?? "",
      }),
    });
  }

  async listMessages(threadId: string): Promise<ConversationMessage[]> {
    return this.request<ConversationMessage[]>(`/v1/conversations/${encodeURIComponent(threadId)}/messages`);
  }

  async getThread(threadId: string): Promise<ConversationThread> {
    return this.request<ConversationThread>(`/v1/conversations/${encodeURIComponent(threadId)}`);
  }

  async sendMessage(threadId: string, body: string, displayName?: string | null, honeypot?: string): Promise<ConversationMessage> {
    return this.request<ConversationMessage>(`/v1/conversations/${encodeURIComponent(threadId)}/messages`, {
      method: "POST",
      body: JSON.stringify({
        body: validateMessageBody(body),
        displayName: displayName ?? null,
        [HONEYPOT_FIELD]: honeypot ?? "",
      }),
    });
  }

  async markRead(threadId: string): Promise<{ marked: number }> {
    return this.request<{ marked: number }>(`/v1/conversations/${encodeURIComponent(threadId)}/read`, {
      method: "POST",
    });
  }

  async archive(threadId: string): Promise<ConversationThread> {
    return this.request<ConversationThread>(`/v1/conversations/${encodeURIComponent(threadId)}/archive`, {
      method: "POST",
    });
  }

  async reopen(threadId: string): Promise<ConversationThread> {
    return this.request<ConversationThread>(`/v1/conversations/${encodeURIComponent(threadId)}/reopen`, {
      method: "POST",
    });
  }

  async recordEvent(threadId: string, eventType: string): Promise<{ ok: true }> {
    return this.request<{ ok: true }>(`/v1/conversations/${encodeURIComponent(threadId)}/events`, {
      method: "POST",
      body: JSON.stringify({ eventType }),
    });
  }

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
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

    return response.json() as Promise<T>;
  }
}
