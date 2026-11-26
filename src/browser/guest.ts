import { MAX_MESSAGE_LENGTH, type Message, type Snapshot, type Thread, type WidgetConfig } from "../contracts.js";
import { issueKey, liveFeed, post } from "./transport.js";

export { MAX_MESSAGE_LENGTH } from "../contracts.js";
export { ApiError, seen as isReadThrough } from "./transport.js";
export type { Message, Snapshot, Thread, WidgetConfig } from "../contracts.js";
export type { WidgetApi, WidgetController, WidgetEvents } from "./widget-api.js";

export interface FeyChatOptions {
  widgetKey: string;
  origin?: string;
  guestToken?: string;
  legacyStorageKey?: string;
}

export interface SendMessage {
  message: string;
  threadId?: string | null;
  /** Reuse the same identifier when retrying this send after an uncertain response. */
  requestId?: string;
  displayName?: string | null;
}

export interface SentMessage { thread: Thread; message: Message; inserted: boolean }
export type ConversationEvent = "minimized" | "closed_after_archive" | "closed_without_archive";

const uuid = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;
const validGuest = (value: string | null): value is string => Boolean(value && (uuid.test(value) || /^[\w-]{43}$/.test(value)));

export class FeyChatClient {
  private readonly origin: string;
  private readonly endpoint: string;
  private readonly storageKey: string;
  private guest: string | null = null;

  constructor({ widgetKey, origin = "https://feychat.ru", guestToken, legacyStorageKey }: FeyChatOptions) {
    if (!uuid.test(widgetKey)) throw new TypeError("A FeyChat widget key is required");
    const api = new URL(origin);
    if (api.protocol !== "https:" && api.protocol !== "http:") throw new TypeError("Invalid FeyChat origin");
    this.origin = api.origin;
    this.endpoint = `${this.origin}/api/v2/widget/${widgetKey.toLowerCase()}/`;
    this.storageKey = `fastchat.v2.${widgetKey.toLowerCase()}`;
    if (guestToken !== undefined) {
      if (!validGuest(guestToken)) throw new TypeError("Invalid FeyChat guest token");
      this.guest = guestToken;
      return;
    }
    try {
      const stored = localStorage.getItem(this.storageKey);
      const legacy = legacyStorageKey ? localStorage.getItem(legacyStorageKey) : null;
      this.guest = validGuest(stored) ? stored : validGuest(legacy) ? legacy : null;
    } catch { /* the browser may disable storage */ }
  }

  get hasGuest(): boolean { return this.guest !== null; }

  private token(): string {
    if (this.guest) return this.guest;
    this.guest = issueKey();
    try { localStorage.setItem(this.storageKey, this.guest); } catch { /* session only */ }
    return this.guest;
  }

  private ask<T>(action: string, body?: object): Promise<T> {
    return post<T>(this.endpoint + action, body, "omit");
  }

  getConfig() { return this.ask<WidgetConfig>("config"); }
  ready() { return this.ask<WidgetConfig>("ready"); }

  getSnapshot(threadId?: string, before?: string | null): Promise<Snapshot | null> {
    return this.guest ? this.ask<Snapshot | null>("snapshot", { guest: this.guest, threadId, before }) : Promise.resolve(null);
  }

  getHistory(before?: string | null): Promise<Thread[]> {
    return this.guest ? this.ask<Thread[]>("history", { guest: this.guest, before }) : Promise.resolve([]);
  }

  getOpenThread(): Promise<Thread | null> {
    return this.guest ? this.ask<Thread | null>("open", { guest: this.guest }) : Promise.resolve(null);
  }

  openThread(): Promise<Thread> {
    return this.ask<Thread>("open", { guest: this.token(), create: true });
  }

  async getMessages(threadId: string): Promise<Snapshot | null> {
    const newest = await this.getSnapshot(threadId);
    if (!newest?.before) return newest;
    const pages = [newest.messages];
    let before: string | null = newest.before;
    while (before) {
      const page = await this.getSnapshot(threadId, before);
      if (!page) break;
      pages.push(page.messages);
      before = page.before;
    }
    return { ...newest, before, messages: pages.reverse().flat() };
  }

  async sendMessage({ message, threadId = null, requestId = issueKey(), displayName }: SendMessage): Promise<SentMessage> {
    const body = message.trim();
    if (!body || body.length > MAX_MESSAGE_LENGTH) throw new RangeError(`Messages must contain 1–${MAX_MESSAGE_LENGTH} characters`);
    return this.ask<SentMessage>("send", { guest: this.token(), threadId, requestId, message: body, displayName });
  }

  async markRead(threadId: string, through?: string) {
    const boundary = through ?? (await this.getSnapshot(threadId))?.messages.at(-1)?.id;
    if (!boundary || !this.guest) return { changed: false };
    return this.ask<{ changed: boolean }>("read", { guest: this.guest, threadId, through: boundary });
  }

  archiveThread(threadId: string) {
    return this.ask<{ changed: boolean }>("archive", { guest: this.guest, threadId });
  }

  reopenThread(threadId: string) {
    return this.ask<Thread>("reopen", { guest: this.guest, threadId });
  }

  recordEvent(threadId: string, eventType: ConversationEvent) {
    return this.ask<{ ok: boolean }>("event", { guest: this.guest, threadId, eventType });
  }

  subscribe(threadId: string, onChange: () => void): () => void {
    if (!this.guest) throw new Error("Open a conversation before subscribing to it");
    return liveFeed(this.origin, () => this.ask("ticket", { guest: this.guest, threadId }), onChange);
  }
}
