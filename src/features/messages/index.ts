/**
 * Messages Feature Module - Public API
 */

// Components
export * from "./components";

// Screens
export * from "./screens";

// Hooks
export { useChats, CHATS_QUERY_KEY } from "./hooks/useChats";
export {
  useChat,
  CHAT_MESSAGES_QUERY_KEY,
  CHAT_HEADER_QUERY_KEY,
  CHAT_ACCESS_QUERY_KEY,
} from "./hooks/useChat";
// export { useAttachmentPicker } from "./hooks/useAttachmentPicker"; // Deshabilitado - sin soporte BD

// Services
export { MessagesService } from "./services";

// Types (legacy + nuevos)
export type {
  Message,
  Chat,
  Attachment,
  MessageType,
  MessageStatus,
  // Nuevos tipos
  ChatMessage,
  ChatParticipant,
  ChatChallengeInfo,
  ChatListItem as ChatListItemType, // Renombrado para evitar conflicto con componente
  MessagesPaginationParams,
  PaginatedMessages,
  ChatHeaderData,
  SendMessageResult,
} from "./types";

// Utils
export {
  formatRelativeTime,
  formatTime,
  formatTimeShort,
  formatDateSeparator,
} from "./utils/formatTime";
export { getInitials } from "./utils/getInitials";
export {
  checkProfanity,
  censorMessage,
  PROFANITY_ERROR_MESSAGE,
} from "./utils/profanityFilter";
