export interface WidgetEvents {
  "open": undefined;
  "close": undefined;
  "message:sent": { threadId: string; messageId: string };
  "message:received": { threadId: string; messageId: string };
  "unread:change": { count: number };
}

export interface WidgetController {
  open(options?: { draft?: string }): void;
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
  interface Window { FeyChat?: WidgetApi }
  interface DocumentEventMap {
    "feychat:ready": CustomEvent<{ key: string; widget: WidgetController }>;
  }
}

const registryKey = Symbol.for("feychat.widgets.v2");

export function registerWidget(key: string, actions: Omit<WidgetController, "subscribe">, events: EventTarget) {
  const host: Window & { [registryKey]?: Map<string, WidgetController> } = window;
  const registry = host[registryKey] ??= new Map();
  const widget: WidgetController = Object.freeze({
    ...actions,
    subscribe<K extends keyof WidgetEvents>(type: K, listener: (detail: WidgetEvents[K]) => void) {
      const handler = (event: Event) => listener((event as CustomEvent<WidgetEvents[K]>).detail);
      events.addEventListener(type, handler);
      return () => events.removeEventListener(type, handler);
    },
  });
  registry.set(key, widget);
  window.FeyChat ??= Object.freeze({ version: 2, getWidget: (id: string) => registry.get(id) });
  document.dispatchEvent(new CustomEvent("feychat:ready", { detail: Object.freeze({ key, widget }) }));
}
