/**
 * Messages Feature Module - Public API
 */

// Components
export * from "./components";

// Screens
export * from "./screens";

// Hooks
export { useChats } from "./hooks/useChats";
export { useChat } from "./hooks/useChat";
export { useAttachmentPicker } from "./hooks/useAttachmentPicker";

// Types
export type {
  Message,
  Chat,
  Attachment,
  MessageType,
  MessageStatus,
} from "./types";

// Utils
export {
  formatRelativeTime,
  formatTime,
  formatTimeShort,
} from "./utils/formatTime";
export { getInitials } from "./utils/getInitials";
