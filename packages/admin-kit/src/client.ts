import type { ConversationListItem, ConversationMessage, ConversationThread } from "@fastchat/core";

export interface FastChatAdminClientOptions {
  apiBaseUrl: string;
  adminToken?: string;
  getAdminToken?: () => string | null | undefined | Promise<string | null | undefined>;
  pathPrefix?: string;
  headers?: HeadersInit | (() => HeadersInit | Promise<HeadersInit>);
  fetchImpl?: typeof fetch;
}

export interface ListConversationsOptions {
  siteKey: string;
  channelKey: string;
  status?: "open" | "archived" | "all";
  limit?: number;
}

export class FastChatAdminClient {
  private readonly apiBaseUrl: string;
  private readonly adminToken: string | undefined;
  private readonly getAdminToken: FastChatAdminClientOptions["getAdminToken"] | undefined;
  private readonly pathPrefix: string;
  private readonly headers: FastChatAdminClientOptions["headers"] | undefined;
  private readonly fetchImpl: typeof fetch;

  constructor(options: FastChatAdminClientOptions) {
    this.apiBaseUrl = options.apiBaseUrl.replace(/\/$/, "");
    this.adminToken = options.adminToken;
    this.getAdminToken = options.getAdminToken;
    this.pathPrefix = options.pathPrefix ?? "/v1/admin";
    this.headers = options.headers;
    this.fetchImpl = options.fetchImpl ?? fetch;
  }

  listConversations(options: ListConversationsOptions): Promise<ConversationListItem[]> {
    const params = new URLSearchParams({
      siteKey: options.siteKey,
      channelKey: options.channelKey,
      status: options.status ?? "open",
      limit: String(options.limit ?? 50),
    });

    return this.request(`/conversations?${params.toString()}`);
  }

  listMessages(threadId: string): Promise<ConversationMessage[]> {
    return this.request(`/conversations/${encodeURIComponent(threadId)}/messages`);
  }

  sendMessage(threadId: string, body: string, adminDisplayName?: string): Promise<ConversationMessage> {
    return this.request(`/conversations/${encodeURIComponent(threadId)}/messages`, {
      method: "POST",
      body: JSON.stringify({ body, adminDisplayName }),
    });
  }

  markRead(threadId: string): Promise<{ marked: number }> {
    return this.request(`/conversations/${encodeURIComponent(threadId)}/read`, { method: "POST" });
  }

  archive(threadId: string): Promise<ConversationThread> {
    return this.request(`/conversations/${encodeURIComponent(threadId)}/archive`, { method: "POST" });
  }

  reopen(threadId: string): Promise<ConversationThread> {
    return this.request(`/conversations/${encodeURIComponent(threadId)}/reopen`, { method: "POST" });
  }

  private async resolveHeaders(initHeaders?: HeadersInit): Promise<Headers> {
    const headers = new Headers({ "content-type": "application/json" });
    const configuredHeaders = typeof this.headers === "function" ? await this.headers() : this.headers;

    if (configuredHeaders) {
      new Headers(configuredHeaders).forEach((value, key) => headers.set(key, value));
    }

    const token = this.adminToken ?? await this.getAdminToken?.();
    if (token) headers.set("authorization", `Bearer ${token}`);

    if (initHeaders) {
      new Headers(initHeaders).forEach((value, key) => headers.set(key, value));
    }

    return headers;
  }

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const response = await this.fetchImpl(new URL(`${this.pathPrefix}${path}`, this.apiBaseUrl), {
      ...init,
      headers: await this.resolveHeaders(init.headers),
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(text || `FastChat admin request failed with ${response.status}`);
    }

    return response.json() as Promise<T>;
  }
}
