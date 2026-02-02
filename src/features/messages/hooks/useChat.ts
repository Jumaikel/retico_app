/**
 * useChat Hook
 * Gestiona una conversación individual con datos reales
 */

import { useCallback, useEffect, useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase/client";
import { useAuthStore } from "@/store/authStore";
import { MessagesService } from "../services/messages.service";
import { CHATS_QUERY_KEY } from "./useChats";
import type {
  ChatMessage,
  ChatHeaderData,
  PaginatedMessages,
  SendMessageResult,
  ChatChallengeInfo,
  ChatReservationInfo,
  ChatType,
} from "../types/chat.types";
import { YesNo } from "@/types/enums/UserRole";
import type { RealtimePostgresInsertPayload } from "@supabase/supabase-js";

// Query keys
export const CHAT_MESSAGES_QUERY_KEY = "chat-messages";
export const CHAT_HEADER_QUERY_KEY = "chat-header";
export const CHAT_CONTEXT_QUERY_KEY = "chat-context";

interface UseChatReturn {
  /** Lista de mensajes del chat */
  messages: ChatMessage[];
  /** Estado de carga inicial */
  isLoading: boolean;
  /** Estado de envío de mensaje */
  isSending: boolean;
  /** Error si existe */
  error: Error | null;
  /** Error de envío */
  sendError: string | null;
  /** ID del usuario actual */
  currentUserId: number | null;
  /** Header del chat */
  chatHeader: ChatHeaderData | null;
  /** Contexto del reto (cancha, fecha, deporte) - solo para proposals */
  challengeContext: ChatChallengeInfo | null;
  /** Contexto de la reserva (cancha, fecha, horas) - solo para reservations */
  reservationContext: ChatReservationInfo | null;
  /** Enviar mensaje de texto */
  sendTextMessage: (text: string) => Promise<SendMessageResult>;
  /** Enviar mensaje inicial con contexto */
  sendInitialMessage: () => Promise<{ sent: boolean; error?: string }>;
  /** Cargar más mensajes (paginación) */
  loadMore: () => void;
  /** Si hay más mensajes para cargar */
  hasMore: boolean;
  /** Limpiar error de envío */
  clearSendError: () => void;
}

export function useChat(
  chatId: string | number,
  chatType: ChatType = "proposals",
): UseChatReturn {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const userId = user?.id ?? null;
  const numericChatId =
    typeof chatId === "string" ? parseInt(chatId, 10) : chatId;

  const [sendError, setSendError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const hasMarkedAsReadRef = useRef(false);

  // Obtener header del chat
  const { data: chatHeader = null } = useQuery<ChatHeaderData | null>({
    queryKey: [CHAT_HEADER_QUERY_KEY, numericChatId, userId, chatType],
    queryFn: async () => {
      if (!userId || isNaN(numericChatId)) return null;
      return MessagesService.getChatHeaderByType(
        numericChatId,
        userId,
        chatType,
      );
    },
    enabled: !!userId && !isNaN(numericChatId),
    staleTime: 1000 * 60 * 5,
  });

  // Obtener contexto del reto (cancha, fecha, deporte)
  const { data: challengeContext = null } = useQuery<ChatChallengeInfo | null>({
    queryKey: [CHAT_CONTEXT_QUERY_KEY, numericChatId, userId, "challenge"],
    queryFn: async () => {
      if (!userId || isNaN(numericChatId) || chatType !== "proposals")
        return null;
      return MessagesService.getChallengeContext(numericChatId, userId);
    },
    enabled: !!userId && !isNaN(numericChatId) && chatType === "proposals",
    staleTime: 1000 * 60 * 10, // 10 minutos (no cambia frecuentemente)
  });

  // Obtener contexto de la reserva (cancha, fecha, horas)
  const { data: reservationContext = null, error: reservationContextError } = useQuery<ChatReservationInfo | null>({
    queryKey: [CHAT_CONTEXT_QUERY_KEY, numericChatId, userId, "reservation"],
    queryFn: async () => {
      console.log("Fetching reservation context:", {
        userId,
        numericChatId,
        chatType,
      });
      if (!userId || isNaN(numericChatId) || chatType !== "reservations")
        return null;
      const result = await MessagesService.getReservationContext(numericChatId);
      console.log("Reservation context result:", result);
      return result;
    },
    enabled: !!userId && !isNaN(numericChatId) && chatType === "reservations",
    staleTime: 1000 * 60 * 10, // 10 minutos (no cambia frecuentemente)
  });

  // Log de errores
  useEffect(() => {
    if (reservationContextError) {
      console.error("Error fetching reservation context:", reservationContextError);
    }
  }, [reservationContextError]);

  // Query principal para mensajes
  const {
    data: messagesData,
    isLoading,
    error,
    refetch,
  } = useQuery<PaginatedMessages>({
    queryKey: [CHAT_MESSAGES_QUERY_KEY, numericChatId, chatType],
    queryFn: async () => {
      if (isNaN(numericChatId)) {
        return { messages: [], nextCursor: null, hasMore: false };
      }
      return MessagesService.getChatMessagesByType(numericChatId, chatType);
    },
    enabled: !isNaN(numericChatId),
    staleTime: 1000 * 10, // 10 segundos
  });

  const messages = messagesData?.messages ?? [];

  // Actualizar hasMore cuando cambian los datos
  useEffect(() => {
    if (messagesData) {
      setHasMore(messagesData.hasMore);
    }
  }, [messagesData]);

  // Marcar como leído al entrar (solo una vez)
  useEffect(() => {
    if (
      userId &&
      !isNaN(numericChatId) &&
      !hasMarkedAsReadRef.current &&
      messages.length > 0
    ) {
      hasMarkedAsReadRef.current = true;
      MessagesService.markMessagesAsReadByType(numericChatId, userId, chatType)
        .then(() => {
          // Invalidar lista de chats para actualizar unread count
          queryClient.invalidateQueries({
            queryKey: [CHATS_QUERY_KEY, userId, chatType],
          });
        })
        .catch((err) => {
          console.error("Error marking chat as read:", err);
        });
    }
  }, [userId, numericChatId, messages.length, queryClient, chatType]);

  // Reset del flag cuando cambia el chat
  useEffect(() => {
    hasMarkedAsReadRef.current = false;
  }, [numericChatId]);

  // Suscripción a Realtime para nuevos mensajes en este chat
  useEffect(() => {
    if (!userId || isNaN(numericChatId)) return;

    // Determinar tabla y filtro según el tipo de chat
    const table =
      chatType === "reservations"
        ? "reserva_mensajes"
        : "reto_postulacion_mensajes";
    const filterColumn =
      chatType === "reservations" ? "rsm_reserva" : "rpm_postulacion";
    const idColumn = chatType === "reservations" ? "rsm_id" : "rpm_id";
    const messageColumn =
      chatType === "reservations" ? "rsm_mensaje" : "rpm_mensaje";
    const dateColumn = chatType === "reservations" ? "rsm_fecha" : "rpm_fecha";
    const readColumn = chatType === "reservations" ? "rsm_leido" : "rpm_leido";
    const userColumn =
      chatType === "reservations" ? "rsm_usuario" : "rpm_usuario";
    const relationColumn =
      chatType === "reservations" ? "rsm_reserva" : "rpm_postulacion";

    const channel = supabase
      .channel(`chat-${chatType}-${numericChatId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table,
          filter: `${filterColumn}=eq.${numericChatId}`,
        },
        (payload: RealtimePostgresInsertPayload<Record<string, unknown>>) => {
          const newMessage = payload.new;

          // Agregar mensaje al cache
          queryClient.setQueryData<PaginatedMessages>(
            [CHAT_MESSAGES_QUERY_KEY, numericChatId, chatType],
            (old) => {
              if (!old) return old;

              const messageExists = old.messages.some(
                (m) => m.id === newMessage[idColumn],
              );
              if (messageExists) return old;

              const mappedMessage: ChatMessage = {
                id: newMessage[idColumn] as number,
                message: newMessage[messageColumn] as string,
                date: newMessage[dateColumn] as string,
                read: newMessage[readColumn] === "SI" ? YesNo.YES : YesNo.NO,
                applicationId: newMessage[relationColumn] as number,
                userId: newMessage[userColumn] as number,
              };

              return {
                ...old,
                messages: [...old.messages, mappedMessage],
              };
            },
          );

          // Si el mensaje es de otro usuario, marcarlo como leído
          if (newMessage[userColumn] !== userId) {
            MessagesService.markMessagesAsReadByType(
              numericChatId,
              userId,
              chatType,
            ).catch(console.error);
          }

          // Invalidar lista de chats
          queryClient.invalidateQueries({
            queryKey: [CHATS_QUERY_KEY, userId, chatType],
          });
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, numericChatId, queryClient, chatType]);

  // Mutation para enviar mensaje
  const sendMutation = useMutation<SendMessageResult, Error, string>({
    mutationFn: async (text: string) => {
      if (!userId) {
        return { success: false, error: "No estás autenticado" };
      }
      return MessagesService.sendMessageByType(
        numericChatId,
        userId,
        text,
        chatType,
      );
    },
    onSuccess: (result) => {
      if (result.success && result.message) {
        // Agregar mensaje al cache optimísticamente
        queryClient.setQueryData<PaginatedMessages>(
          [CHAT_MESSAGES_QUERY_KEY, numericChatId, chatType],
          (old) => {
            if (!old) return old;
            return {
              ...old,
              messages: [...old.messages, result.message!],
            };
          },
        );

        // Invalidar lista de chats
        queryClient.invalidateQueries({
          queryKey: [CHATS_QUERY_KEY, userId, chatType],
        });

        setSendError(null);
      } else if (!result.success && result.error) {
        setSendError(result.error);
      }
    },
    onError: (error) => {
      setSendError(error.message || "Error al enviar el mensaje");
    },
  });

  // Función para enviar mensaje
  const sendTextMessage = useCallback(
    async (text: string): Promise<SendMessageResult> => {
      setSendError(null);
      return sendMutation.mutateAsync(text);
    },
    [sendMutation],
  );

  // Función para enviar mensaje inicial con contexto del reto
  const sendInitialMessage = useCallback(async (): Promise<{
    sent: boolean;
    error?: string;
  }> => {
    // Solo aplicable para propuestas, no para reservas
    if (chatType === "reservations") {
      return {
        sent: false,
        error: "No aplica para conversaciones de reservas",
      };
    }

    if (!userId || isNaN(numericChatId) || !challengeContext) {
      return { sent: false, error: "No se pudo obtener contexto del reto" };
    }

    const result = await MessagesService.sendInitialContextMessage(
      numericChatId,
      userId,
      {
        courtName: challengeContext.courtName,
        date: challengeContext.date,
        sportName: challengeContext.sportName,
      },
    );

    if (result.sent) {
      // Refetch mensajes para mostrar el nuevo
      refetch();
      // Invalidar lista de chats
      queryClient.invalidateQueries({
        queryKey: [CHATS_QUERY_KEY, userId, chatType],
      });
    }

    return result;
  }, [userId, numericChatId, challengeContext, refetch, queryClient, chatType]);

  // Función para cargar más (paginación básica)
  const loadMore = useCallback(() => {
    // Por ahora solo refetch - se puede implementar cursor-based pagination
    refetch();
  }, [refetch]);

  // Limpiar error de envío
  const clearSendError = useCallback(() => {
    setSendError(null);
  }, []);

  return {
    messages,
    isLoading,
    isSending: sendMutation.isPending,
    error: error as Error | null,
    sendError,
    currentUserId: userId,
    chatHeader,
    challengeContext,
    reservationContext,
    sendTextMessage,
    sendInitialMessage,
    loadMore,
    hasMore,
    clearSendError,
  };
}
