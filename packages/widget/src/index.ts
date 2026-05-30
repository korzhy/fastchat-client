export * from "./client.js";
export * from "./widget.js";
export * from "./react.js";

// Re-export the shared conversation types so consumers can depend solely on
// @fastchat/widget without also importing @fastchat/core directly.
export type {
  ConversationMessage,
  ConversationThread,
  ConversationListItem,
  ConversationStatus,
  ConversationSenderRole,
  FastChatPublicConfig,
} from "@fastchat/core";
