/**
 * Messages Module Types
 * Types para el módulo de mensajería
 */

export type MessageType = "text" | "image" | "file";
export type MessageStatus =
  | "sending"
  | "sent"
  | "delivered"
  | "read"
  | "failed";

export interface Attachment {
  type: "image" | "file";
  uri: string;
  name?: string;
  size?: number;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  senderName?: string;
  text?: string;
  type: MessageType;
  attachments?: Attachment[];
  createdAt: string;
  status: MessageStatus;
}

export interface Chat {
  id: string;
  title: string;
  lastMessage: string;
  lastMessageAt: string;
  avatarInitials: string;
  isOnline: boolean;
  unreadCount: number;
}

export interface ChatHeader {
  title: string;
  subtitle?: string;
  avatarInitials?: string;
  online?: boolean;
}
