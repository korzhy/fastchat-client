import type { FastChatPublicConfig } from "@fastchat/core";
export interface FastChatWidgetController {
    open(): void;
    close(): void;
    destroy(): void;
}
export declare function createFastChatWidget(config: FastChatPublicConfig): FastChatWidgetController;
//# sourceMappingURL=widget.d.ts.map