export class ApiError extends Error {
    status;
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}
export async function post(url, data = {}, credentials = "same-origin") {
    const response = await fetch(url, {
        method: "POST", credentials, headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok)
        throw new ApiError(response.status, payload && typeof payload.error === "string" ? payload.error : "FastChat is unavailable");
    return payload;
}
export function liveFeed(api, getTicket, onChange) {
    let socket, stopped = false, connecting = false, reconnectAt = 0, delay = 1500;
    let lastCheck = Date.now(), lastSignal = 0;
    let pendingUpdate;
    const url = new URL("/api/v2/live", api);
    url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
    const update = () => {
        const now = Date.now();
        if (stopped || document.hidden)
            return;
        const wait = 250 - (now - lastSignal);
        if (wait > 0) {
            pendingUpdate ??= window.setTimeout(() => {
                pendingUpdate = undefined;
                update();
            }, wait);
            return;
        }
        window.clearTimeout(pendingUpdate);
        pendingUpdate = undefined;
        lastSignal = lastCheck = now;
        onChange();
    };
    const closed = () => {
        if (stopped)
            return;
        socket = undefined;
        reconnectAt = Date.now() + delay;
        delay = Math.min(delay * 2, 20_000);
    };
    async function connect() {
        if (stopped || connecting || socket || Date.now() < reconnectAt || document.hidden)
            return;
        connecting = true;
        try {
            const { ticket } = await getTicket();
            if (stopped)
                return;
            const current = socket = new WebSocket(url, ["fastchat-v2", ticket]);
            current.addEventListener("open", () => {
                delay = 1500;
                update();
            });
            current.addEventListener("message", update);
            current.addEventListener("close", closed);
            current.addEventListener("error", () => current.close());
        }
        catch {
            closed();
        }
        finally {
            connecting = false;
        }
    }
    const check = () => {
        if (document.hidden)
            return;
        const period = socket?.readyState === WebSocket.OPEN ? 60_000 : 10_000;
        if (Date.now() - lastCheck >= period)
            update();
        void connect();
    };
    const visible = () => {
        update();
        void connect();
    };
    const timer = window.setInterval(check, 2000);
    document.addEventListener("visibilitychange", visible);
    window.addEventListener("online", visible);
    void connect();
    return () => {
        stopped = true;
        window.clearInterval(timer);
        window.clearTimeout(pendingUpdate);
        document.removeEventListener("visibilitychange", visible);
        window.removeEventListener("online", visible);
        socket?.close();
    };
}
export function issueKey() { return crypto.randomUUID(); }
export function seen(id, boundary) {
    return Boolean(id && boundary && BigInt(id) <= BigInt(boundary));
}
