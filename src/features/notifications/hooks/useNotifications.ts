/**
 * useNotifications Hook
 * Hook para consultar notificaciones del usuario con react-query
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { NotificationsRepositoryImpl } from "@/datasources/repositories/notifications.repository.impl";
import type { Notification } from "@/types/entities/notification.entity";

const notificationsRepo = new NotificationsRepositoryImpl();

/**
 * Hook para obtener notificaciones del usuario
 */
export function useNotifications(
  userId: number | undefined,
  options?: { limit?: number; offset?: number },
) {
  return useQuery({
    queryKey: ["notifications", userId, options?.offset],
    queryFn: () => {
      if (!userId) throw new Error("User ID is required");
      return notificationsRepo.getByUserIdPaginated(userId, options);
    },
    enabled: !!userId,
    staleTime: 1000 * 60, // 1 minuto
  });
}

/**
 * Hook para obtener el conteo de notificaciones no leídas
 */
export function useUnreadNotificationsCount(userId: number | undefined) {
  return useQuery({
    queryKey: ["notifications_unread_count", userId],
    queryFn: () => {
      if (!userId) throw new Error("User ID is required");
      return notificationsRepo.countUnread(userId);
    },
    enabled: !!userId,
    staleTime: 1000 * 30, // 30 segundos
  });
}

/**
 * Hook para marcar una notificación como leída
 */
export function useMarkAsRead(userId: number | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (notificationId: number) => {
      if (!userId) throw new Error("User ID is required");
      return notificationsRepo.markAsRead(notificationId);
    },
    onMutate: async (notificationId) => {
      // Cancelar queries activas
      await queryClient.cancelQueries({ queryKey: ["notifications", userId] });
      await queryClient.cancelQueries({
        queryKey: ["notifications_unread_count", userId],
      });

      // Guardar snapshot previo
      const previousNotifications = queryClient.getQueryData<Notification[]>([
        "notifications",
        userId,
      ]);
      const previousCount = queryClient.getQueryData<number>([
        "notifications_unread_count",
        userId,
      ]);

      // Actualización optimista
      if (previousNotifications) {
        queryClient.setQueryData<Notification[]>(
          ["notifications", userId],
          previousNotifications.map((notif) =>
            notif.id === notificationId
              ? { ...notif, readAt: new Date().toISOString() }
              : notif,
          ),
        );
      }

      if (typeof previousCount === "number" && previousCount > 0) {
        queryClient.setQueryData<number>(
          ["notifications_unread_count", userId],
          previousCount - 1,
        );
      }

      return { previousNotifications, previousCount };
    },
    onError: (_err, _notificationId, context) => {
      // Revertir cambios optimistas
      if (context?.previousNotifications) {
        queryClient.setQueryData(
          ["notifications", userId],
          context.previousNotifications,
        );
      }
      if (context?.previousCount !== undefined) {
        queryClient.setQueryData(
          ["notifications_unread_count", userId],
          context.previousCount,
        );
      }
    },
    onSettled: () => {
      // Invalidar queries
      queryClient.invalidateQueries({ queryKey: ["notifications", userId] });
      queryClient.invalidateQueries({
        queryKey: ["notifications_unread_count", userId],
      });
    },
  });
}

/**
 * Hook para marcar todas las notificaciones como leídas
 */
export function useMarkAllAsRead(userId: number | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => {
      if (!userId) throw new Error("User ID is required");
      return notificationsRepo.markAllAsReadByUserId(userId);
    },
    onMutate: async () => {
      // Cancelar queries activas
      await queryClient.cancelQueries({ queryKey: ["notifications", userId] });
      await queryClient.cancelQueries({
        queryKey: ["notifications_unread_count", userId],
      });

      // Guardar snapshot previo
      const previousNotifications = queryClient.getQueryData<Notification[]>([
        "notifications",
        userId,
      ]);
      const previousCount = queryClient.getQueryData<number>([
        "notifications_unread_count",
        userId,
      ]);

      // Actualización optimista
      if (previousNotifications) {
        const now = new Date().toISOString();
        queryClient.setQueryData<Notification[]>(
          ["notifications", userId],
          previousNotifications.map((notif) =>
            notif.readAt === null ? { ...notif, readAt: now } : notif,
          ),
        );
      }

      queryClient.setQueryData<number>(
        ["notifications_unread_count", userId],
        0,
      );

      return { previousNotifications, previousCount };
    },
    onError: (_err, _variables, context) => {
      // Revertir cambios optimistas
      if (context?.previousNotifications) {
        queryClient.setQueryData(
          ["notifications", userId],
          context.previousNotifications,
        );
      }
      if (context?.previousCount !== undefined) {
        queryClient.setQueryData(
          ["notifications_unread_count", userId],
          context.previousCount,
        );
      }
    },
    onSettled: () => {
      // Invalidar queries
      queryClient.invalidateQueries({ queryKey: ["notifications", userId] });
      queryClient.invalidateQueries({
        queryKey: ["notifications_unread_count", userId],
      });
    },
  });
}
