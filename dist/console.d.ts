import type { FastChatAdminClient } from "./client.js";
import { type FastChatAdminChannelConfig } from "./react.js";
export interface FastChatOperatorConsoleProps {
    client: FastChatAdminClient;
    channels: FastChatAdminChannelConfig[];
    adminDisplayName?: string | null;
    title?: string;
    enabled?: boolean;
    className?: string;
    onError?: (error: unknown) => void;
}
export declare function FastChatOperatorConsole({ client, channels, adminDisplayName, title, enabled, className, onError, }: FastChatOperatorConsoleProps): import("react/jsx-runtime").JSX.Element;
//# sourceMappingURL=console.d.ts.map