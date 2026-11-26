import { MAX_MESSAGE_LENGTH } from "../contracts.js";
import { issueKey, liveFeed, post } from "./transport.js";
export { MAX_MESSAGE_LENGTH } from "../contracts.js";
export { ApiError, seen as isReadThrough } from "./transport.js";
const uuid = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;
const validGuest = (value) => Boolean(value && (uuid.test(value) || /^[\w-]{43}$/.test(value)));
export class FeyChatClient {
    origin;
    endpoint;
    storageKey;
    guest = null;
    constructor({ widgetKey, origin = "https://feychat.ru", guestToken, legacyStorageKey }) {
        if (!uuid.test(widgetKey))
            throw new TypeError("A FeyChat widget key is required");
        const api = new URL(origin);
        if (api.protocol !== "https:" && api.protocol !== "http:")
            throw new TypeError("Invalid FeyChat origin");
        this.origin = api.origin;
        this.endpoint = `${this.origin}/api/v2/widget/${widgetKey.toLowerCase()}/`;
        this.storageKey = `fastchat.v2.${widgetKey.toLowerCase()}`;
        if (guestToken !== undefined) {
            if (!validGuest(guestToken))
                throw new TypeError("Invalid FeyChat guest token");
            this.guest = guestToken;
            return;
        }
        try {
            const stored = localStorage.getItem(this.storageKey);
            const legacy = legacyStorageKey ? localStorage.getItem(legacyStorageKey) : null;
            this.guest = validGuest(stored) ? stored : validGuest(legacy) ? legacy : null;
        }
        catch { /* the browser may disable storage */ }
    }
    get hasGuest() { return this.guest !== null; }
    token() {
        if (this.guest)
            return this.guest;
        this.guest = issueKey();
        try {
            localStorage.setItem(this.storageKey, this.guest);
        }
        catch { /* session only */ }
        return this.guest;
    }
    ask(action, body) {
        return post(this.endpoint + action, body, "omit");
    }
    getConfig() { return this.ask("config"); }
    ready() { return this.ask("ready"); }
    getSnapshot(threadId, before) {
        return this.guest ? this.ask("snapshot", { guest: this.guest, threadId, before }) : Promise.resolve(null);
    }
    getHistory(before) {
        return this.guest ? this.ask("history", { guest: this.guest, before }) : Promise.resolve([]);
    }
    getOpenThread() {
        return this.guest ? this.ask("open", { guest: this.guest }) : Promise.resolve(null);
    }
    openThread() {
        return this.ask("open", { guest: this.token(), create: true });
    }
    async getMessages(threadId) {
        const newest = await this.getSnapshot(threadId);
        if (!newest?.before)
            return newest;
        const pages = [newest.messages];
        let before = newest.before;
        while (before) {
            const page = await this.getSnapshot(threadId, before);
            if (!page)
                break;
            pages.push(page.messages);
            before = page.before;
        }
        return { ...newest, before, messages: pages.reverse().flat() };
    }
    async sendMessage({ message, threadId = null, requestId = issueKey(), displayName }) {
        const body = message.trim();
        if (!body || body.length > MAX_MESSAGE_LENGTH)
            throw new RangeError(`Messages must contain 1–${MAX_MESSAGE_LENGTH} characters`);
        return this.ask("send", { guest: this.token(), threadId, requestId, message: body, displayName });
    }
    async markRead(threadId, through) {
        const boundary = through ?? (await this.getSnapshot(threadId))?.messages.at(-1)?.id;
        if (!boundary || !this.guest)
            return { changed: false };
        return this.ask("read", { guest: this.guest, threadId, through: boundary });
    }
    archiveThread(threadId) {
        return this.ask("archive", { guest: this.guest, threadId });
    }
    reopenThread(threadId) {
        return this.ask("reopen", { guest: this.guest, threadId });
    }
    recordEvent(threadId, eventType) {
        return this.ask("event", { guest: this.guest, threadId, eventType });
    }
    subscribe(threadId, onChange) {
        if (!this.guest)
            throw new Error("Open a conversation before subscribing to it");
        return liveFeed(this.origin, () => this.ask("ticket", { guest: this.guest, threadId }), onChange);
    }
}
