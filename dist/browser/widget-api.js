const registryKey = Symbol.for("feychat.widgets.v2");
export function registerWidget(key, actions, events) {
    const host = window;
    const registry = host[registryKey] ??= new Map();
    const widget = Object.freeze({
        ...actions,
        subscribe(type, listener) {
            const handler = (event) => listener(event.detail);
            events.addEventListener(type, handler);
            return () => events.removeEventListener(type, handler);
        },
    });
    registry.set(key, widget);
    window.FeyChat ??= Object.freeze({ version: 2, getWidget: (id) => registry.get(id) });
    document.dispatchEvent(new CustomEvent("feychat:ready", { detail: Object.freeze({ key, widget }) }));
}
