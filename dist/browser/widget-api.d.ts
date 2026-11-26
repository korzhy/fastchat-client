export interface WidgetEvents {
    "open": undefined;
    "close": undefined;
    "message:sent": {
        threadId: string;
        messageId: string;
    };
    "message:received": {
        threadId: string;
        messageId: string;
    };
    "unread:change": {
        count: number;
    };
}
export interface WidgetController {
    open(options?: {
        draft?: string;
    }): void;
    close(): void;
    setDraft(text: string): boolean;
    getUnreadCount(): number;
    subscribe<K extends keyof WidgetEvents>(type: K, listener: (detail: WidgetEvents[K]) => void): () => void;
}
export interface WidgetApi {
    readonly version: 2;
    getWidget(key: string): WidgetController | undefined;
}
declare global {
    interface Window {
        FeyChat?: WidgetApi;
    }
    interface DocumentEventMap {
        "feychat:ready": CustomEvent<{
            key: string;
            widget: WidgetController;
        }>;
    }
}
export declare function registerWidget(key: string, actions: Omit<WidgetController, "subscribe">, events: EventTarget): void;
