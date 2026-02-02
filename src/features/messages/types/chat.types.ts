/**
 * Chat Types for Messages Module
 * Tipos basados en el modelo real de DB (reto_postulacion_mensajes y reserva_mensajes)
 */

import type { YesNo } from "@/types/enums/UserRole";

/**
 * Tipo de chat
 */
export type ChatType = "proposals" | "reservations";

/**
 * Mensaje individual de chat (basado en reto_postulacion_mensajes)
 */
export interface ChatMessage {
  id: number;
  message: string;
  date: string;
  read: YesNo;
  applicationId: number; // rtp_id (postulación)
  userId: number; // quien envió el mensaje
}

/**
 * Mensaje de reserva (basado en reserva_mensajes)
 */
export interface ReservationChatMessage {
  id: number;
  message: string;
  date: string;
  read: YesNo;
  reservationId: number; // rsv_id
  userId: number; // quien envió el mensaje
}

/**
 * Usuario participante del chat
 */
export interface ChatParticipant {
  id: number;
  name: string;
  lastName?: string | null;
  avatar?: string | null;
}

/**
 * Información del reto/reserva asociada al chat
 */
export interface ChatChallengeInfo {
  challengeId: number;
  reservationId?: number | null;
  courtName?: string | null;
  date?: string | null;
  startTime?: string | null;
  sportName?: string | null;
  message?: string | null;
}

/**
 * Información de la reserva para el contexto del chat
 */
export interface ChatReservationInfo {
  reservationId: number;
  courtName?: string | null;
  date?: string | null;
  startTime?: string | null;
  endTime?: string | null;
  sportName?: string | null;
  reservationStatus?: string | null;
}

/**
 * Item de la lista de chats
 */
export interface ChatListItem {
  /** Tipo de chat */
  chatType: ChatType;
  /** ID de la postulación (rtp_id) o reserva (rsv_id) - usado como chatId */
  chatId: number;
  /** Usuario con quien se chatea */
  otherUser: ChatParticipant;
  /** Último mensaje del chat */
  lastMessage: string | null;
  /** Fecha del último mensaje */
  lastMessageAt: string | null;
  /** Cantidad de mensajes no leídos */
  unreadCount: number;
  /** Info del reto/reserva asociado */
  challengeInfo?: ChatChallengeInfo | null;
  /** Estado de la postulación */
  applicationStatus?: string | null;
}

/**
 * Parámetros de paginación para mensajes
 */
export interface MessagesPaginationParams {
  pageSize?: number;
  cursor?: string | null;
}

/**
 * Resultado paginado de mensajes
 */
export interface PaginatedMessages {
  messages: ChatMessage[];
  nextCursor: string | null;
  hasMore: boolean;
}

/**
 * Header del chat para la UI
 */
export interface ChatHeaderData {
  title: string;
  subtitle?: string;
  avatarInitials: string;
  avatarUrl?: string | null;
  applicationStatus?: string | null;
  online?: boolean;
  rating?: number | null;
}

/**
 * Resultado de envío de mensaje
 */
export interface SendMessageResult {
  success: boolean;
  message?: ChatMessage;
  error?: string;
}
