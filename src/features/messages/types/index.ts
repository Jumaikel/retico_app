/**
 * Messages Module - Public Types Export
 */

// Tipos legacy (para compatibilidad)
export type {
  Message,
  Chat,
  ChatHeader,
  Attachment,
  MessageType,
  MessageStatus,
} from "./messages.types";

// Tipos nuevos (basados en BD real)
export type {
  ChatMessage,
  ChatParticipant,
  ChatChallengeInfo,
  ChatReservationInfo,
  ChatListItem,
  MessagesPaginationParams,
  PaginatedMessages,
  ChatHeaderData,
  SendMessageResult,
} from "./chat.types";
