export declare const MAX_MESSAGE_LENGTH = 3300;
export type Role = "owner" | "operator";
export type Side = "left" | "right";
export type Filter = "all" | "waiting" | "archived";
export interface Workspace {
    id: string;
    name: string;
    role: Role;
}
export interface WidgetConfig {
    title: string;
    color: string;
    side: Side;
}
export interface Site extends WidgetConfig {
    id: string;
    workspaceId: string;
    widgetKey: string;
    origin: string;
    origins: string[];
    installedAt: string | null;
    installedOrigin: string | null;
}
export interface Thread {
    id: string;
    siteId: string;
    status: "open" | "archived";
    lastAt: string;
    lastSender: "guest" | "operator";
    guestRead: string | null;
    operatorRead: string | null;
    guestDisplayName?: string | null;
    createdAt?: string;
    reopenAllowed?: boolean;
    siteTitle?: string;
    preview?: string;
}
export interface Message {
    id: string;
    sender: "guest" | "operator";
    senderDisplayName?: string | null;
    body: string;
    createdAt: string;
}
export interface Snapshot {
    thread: Thread;
    messages: Message[];
    before: string | null;
    unreadCount?: number;
}
export interface ChangeScope {
    workspaceId: string;
    threadId?: string;
}
export interface Mutation extends ChangeScope {
    inserted?: boolean;
    changed?: boolean;
    thread?: Thread;
    message?: Message;
}
export interface TelegramStatus {
    customBot: string | null;
    active: {
        username: string;
        chat: string;
    } | null;
    pending: {
        id: string;
        chat: string | null;
        expiresAt: string;
    } | null;
    deliveries: {
        id: string;
        state: "queued" | "retrying" | "delivered" | "failed" | "cancelled";
        attempts: number;
        createdAt: string;
        failure: string | null;
    }[];
}
