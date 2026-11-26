import { type Message, type Snapshot, type Thread, type WidgetConfig } from "../contracts.js";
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
export interface SentMessage {
    thread: Thread;
    message: Message;
    inserted: boolean;
}
export type ConversationEvent = "minimized" | "closed_after_archive" | "closed_without_archive";
export declare class FeyChatClient {
    private readonly origin;
    private readonly endpoint;
    private readonly storageKey;
    private guest;
    constructor({ widgetKey, origin, guestToken, legacyStorageKey }: FeyChatOptions);
    get hasGuest(): boolean;
    private token;
    private ask;
    getConfig(): Promise<WidgetConfig>;
    ready(): Promise<WidgetConfig>;
    getSnapshot(threadId?: string, before?: string | null): Promise<Snapshot | null>;
    getHistory(before?: string | null): Promise<Thread[]>;
    getOpenThread(): Promise<Thread | null>;
    openThread(): Promise<Thread>;
    getMessages(threadId: string): Promise<Snapshot | null>;
    sendMessage({ message, threadId, requestId, displayName }: SendMessage): Promise<SentMessage>;
    markRead(threadId: string, through?: string): Promise<{
        changed: boolean;
    }>;
    archiveThread(threadId: string): Promise<{
        changed: boolean;
    }>;
    reopenThread(threadId: string): Promise<Thread>;
    recordEvent(threadId: string, eventType: ConversationEvent): Promise<{
        ok: boolean;
    }>;
    subscribe(threadId: string, onChange: () => void): () => void;
}
