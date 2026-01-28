/**
 * useChats Hook
 * Gestiona la lista de chats/conversaciones usando datos reales
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase/client";
import { useAuthStore } from "@/store/authStore";
import { MessagesService } from "../services/messages.service";
import type { ChatListItem, ChatType } from "../types/chat.types";
import type { RealtimePostgresInsertPayload } from "@supabase/supabase-js";

// Query keys
export const CHATS_QUERY_KEY = "messages-chats";

interface UseChatsParams {
  /** Tipo de chat a mostrar */
  chatType?: ChatType;
}

interface UseChatsReturn {
  /** Lista completa de chats */
  chats: ChatListItem[];
  /** Lista filtrada por búsqueda */
  filteredChats: ChatListItem[];
  /** Estado de carga inicial */
  isLoading: boolean;
  /** Estado de recarga */
  isRefetching: boolean;
  /** Error si existe */
  error: Error | null;
  /** Query de búsqueda actual */
  searchQuery: string;
  /** Setter para query de búsqueda */
  setSearchQuery: (query: string) => void;
  /** Función para refrescar manualmente */
  refresh: () => Promise<void>;
  /** Total de mensajes no leídos */
  totalUnreadCount: number;
}

export function useChats(params: UseChatsParams = {}): UseChatsReturn {
  const { chatType = "proposals" } = params;
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const userId = user?.id;

  const [searchQuery, setSearchQuery] = useState("");

  // Query principal para obtener chats
  const {
    data: chats = [],
    isLoading,
    isFetching: isRefetching,
    error,
    refetch,
  } = useQuery<ChatListItem[], Error>({
    queryKey: [CHATS_QUERY_KEY, userId, chatType],
    queryFn: async () => {
      if (!userId) return [];
      return MessagesService.getChatsForUser(userId, chatType);
    },
    enabled: !!userId,
    staleTime: 1000 * 30, // 30 segundos
    refetchOnWindowFocus: true,
  });

  // Suscripción a Realtime para nuevos mensajes
  useEffect(() => {
    if (!userId) return;

    const tableName =
      chatType === "reservations"
        ? "reserva_mensajes"
        : "reto_postulacion_mensajes";

    const channel = supabase
      .channel(`messages-realtime-${chatType}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: tableName,
        },
        (payload: RealtimePostgresInsertPayload<Record<string, unknown>>) => {
          queryClient.invalidateQueries({
            queryKey: [CHATS_QUERY_KEY, userId, chatType],
          });
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, queryClient, chatType]);

  // Filtrar chats por búsqueda
  const filteredChats = useMemo(() => {
    if (!searchQuery.trim()) return chats;

    const query = searchQuery.toLowerCase();
    return chats.filter((chat) => {
      const nameMatch = chat.otherUser.name.toLowerCase().includes(query);
      const lastNameMatch = chat.otherUser.lastName
        ?.toLowerCase()
        .includes(query);
      const messageMatch = chat.lastMessage?.toLowerCase().includes(query);
      const courtMatch = chat.challengeInfo?.courtName
        ?.toLowerCase()
        .includes(query);

      return nameMatch || lastNameMatch || messageMatch || courtMatch;
    });
  }, [chats, searchQuery]);

  // Calcular total de no leídos
  const totalUnreadCount = useMemo(() => {
    return chats.reduce((total, chat) => total + chat.unreadCount, 0);
  }, [chats]);

  // Función de refresh
  const refresh = useCallback(async () => {
    await refetch();
  }, [refetch]);

  return {
    chats,
    filteredChats,
    isLoading,
    isRefetching,
    error: error as Error | null,
    searchQuery,
    setSearchQuery,
    refresh,
    totalUnreadCount,
  };
}
