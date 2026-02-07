/**
 * useNotificationsRealtime Hook
 * Escucha cambios en tiempo real de notificaciones usando Supabase Realtime
 */

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase/client";
import type { RealtimeChannel } from "@supabase/supabase-js";

/**
 * Hook que escucha nuevas notificaciones en tiempo real
 * @param userId - ID del usuario para filtrar notificaciones
 * @param enabled - Si el realtime está habilitado (por defecto true)
 */
export function useNotificationsRealtime(
  userId: number | undefined,
  enabled: boolean = true,
) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!userId || !enabled) return;

    let channel: RealtimeChannel;

    try {
      // Crear canal para escuchar inserts en notificaciones
      channel = supabase
        .channel(`notifications_user_${userId}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "notificaciones",
            filter: `ntf_usuario=eq.${userId}`,
          },
          (payload: any) => {
            console.log("Nueva notificación recibida:", payload);

            // Invalidar queries para refrescar datos
            queryClient.invalidateQueries({
              queryKey: ["notifications", userId],
            });
            queryClient.invalidateQueries({
              queryKey: ["notifications_unread_count", userId],
            });

            // Opcional: mostrar toast/alert
            // TODO: Agregar toast notification si existe componente
          },
        )
        .on(
          "postgres_changes",
          {
            event: "UPDATE",
            schema: "public",
            table: "notificaciones",
            filter: `ntf_usuario=eq.${userId}`,
          },
          (payload: any) => {
            console.log("Notificación actualizada:", payload);

            // Invalidar queries
            queryClient.invalidateQueries({
              queryKey: ["notifications", userId],
            });
            queryClient.invalidateQueries({
              queryKey: ["notifications_unread_count", userId],
            });
          },
        )
        .subscribe((status: any) => {
          console.log("Estado del canal de notificaciones:", status);
        });

      console.log(
        "Canal de notificaciones realtime iniciado para usuario:",
        userId,
      );
    } catch (error) {
      console.error(
        "Error al configurar canal de notificaciones realtime:",
        error,
      );
      // TODO: Reportar a Sentry
    }

    // Cleanup
    return () => {
      if (channel) {
        console.log("Desuscribiendo canal de notificaciones");
        supabase.removeChannel(channel);
      }
    };
  }, [userId, enabled, queryClient]);
}
