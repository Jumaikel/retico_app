/**
 * Notifications Screen
 * Centro de notificaciones in-app — diseño minimalista estilo Instagram
 */

import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Pressable,
} from "react-native";
import { useRouter } from "expo-router";
import { Bell, BellOff, CheckCheck } from "lucide-react-native";
import { useAuthStore } from "@/store/authStore";
import {
  useNotifications,
  useMarkAsRead,
  useMarkAllAsRead,
  useUnreadNotificationsCount,
} from "@/features/notifications/hooks/useNotifications";
import { useNotificationsRealtime } from "@/features/notifications/hooks/useNotificationsRealtime";
import { colors, spacing, typography } from "@/styles/theme";
import type { Notification } from "@/types/entities/notification.entity";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { NotificationSkeleton } from "@/components/ui/SkeletonLoaders";
import { EmptyState } from "@/components/ui/EmptyState";

/**
 * Formatea una fecha relativa (ej: "hace 5 minutos")
 */
function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "Ahora";
  if (diffMins < 60) return `Hace ${diffMins} min`;
  if (diffHours < 24) return `Hace ${diffHours} h`;
  if (diffDays === 1) return "Ayer";
  if (diffDays < 7) return `Hace ${diffDays} días`;

  return date.toLocaleDateString("es-ES", { day: "numeric", month: "short" });
}

export default function NotificationsScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [refreshing, setRefreshing] = useState(false);

  const userId = user?.id;

  // Queries
  const {
    data: notifications = [],
    isLoading,
    refetch,
  } = useNotifications(userId, { limit: 50 });

  const { data: unreadCount = 0 } = useUnreadNotificationsCount(userId);

  // Mutations
  const markAsReadMutation = useMarkAsRead(userId);
  const markAllAsReadMutation = useMarkAllAsRead(userId);

  // Realtime
  useNotificationsRealtime(userId, true);

  // Handlers
  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleNotificationPress = async (notification: Notification) => {
    // Marcar como leída si no lo está
    if (!notification.readAt) {
      try {
        await markAsReadMutation.mutateAsync(notification.id);
      } catch (error) {
        console.error("Error al marcar como leída:", error);
      }
    }

    // Navegar según la entidad
    if (notification.entity && notification.entityId) {
      switch (notification.entity) {
        case "reserva":
        case "reservas":
          router.push(`/reservations/${notification.entityId}`);
          break;

        case "cancha":
        case "canchas":
          router.push(`/courts/${notification.entityId}`);
          break;

        case "reto":
        case "retos":
        case "propuesta":
        case "propuestas":
          router.push(`/proposals/${notification.entityId}`);
          break;

        case "mensaje":
        case "mensajes":
          router.push(`/messages/${notification.entityId}`);
          break;

        case "equipo":
        case "equipos":
          router.push(`/teams/${notification.entityId}`);
          break;

        default:
          console.warn(`Entidad desconocida: ${notification.entity}`);
          break;
      }
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsReadMutation.mutateAsync();
    } catch (error) {
      console.error("Error al marcar todas como leídas:", error);
    }
  };

  // ─── Mark-all right action ──────────────────────────────
  const markAllAction =
    unreadCount > 0 ? (
      <Pressable
        onPress={handleMarkAllAsRead}
        disabled={markAllAsReadMutation.isPending}
        style={({ pressed }) => [pressed && { opacity: 0.5 }]}
      >
        <CheckCheck size={22} color={colors.brand.primary} />
      </Pressable>
    ) : undefined;

  // ─── Notification Item ──────────────────────────────────
  const renderNotificationItem = ({ item }: { item: Notification }) => {
    const isUnread = !item.readAt;

    return (
      <TouchableOpacity
        style={[
          styles.notificationItem,
          isUnread && styles.notificationItemUnread,
        ]}
        onPress={() => handleNotificationPress(item)}
        activeOpacity={0.6}
      >
        {/* Indicator dot */}
        <View style={styles.dotColumn}>
          {isUnread && <View style={styles.unreadDot} />}
        </View>

        {/* Icon */}
        <View
          style={[
            styles.iconCircle,
            isUnread ? styles.iconCircleActive : styles.iconCircleInactive,
          ]}
        >
          <Bell
            size={18}
            color={
              isUnread ? colors.brand.primary : colors.light.text.tertiary
            }
          />
        </View>

        {/* Content */}
        <View style={styles.notificationContent}>
          <Text
            style={[
              styles.notificationTitle,
              isUnread && styles.notificationTitleUnread,
            ]}
            numberOfLines={1}
          >
            {item.title}
          </Text>

          {item.body && (
            <Text style={styles.notificationBody} numberOfLines={2}>
              {item.body}
            </Text>
          )}

          <Text style={styles.notificationTime}>
            {formatRelativeTime(item.createdAt ?? "")}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  // ─── Loading ───────────────────────────────────────────────
  if (isLoading) {
    return (
      <View style={styles.container}>
        <ScreenHeader title="Notificaciones" onBack={() => router.back()} />
        <NotificationSkeleton count={8} />
      </View>
    );
  }

  // ─── Empty ─────────────────────────────────────────────────
  if (notifications.length === 0) {
    return (
      <View style={styles.container}>
        <ScreenHeader title="Notificaciones" onBack={() => router.back()} />
        <EmptyState
          icon="notifications-off-outline"
          title="Sin notificaciones"
          message="Te notificaremos cuando haya novedades"
        />
      </View>
    );
  }

  // ─── Main ──────────────────────────────────────────────────
  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Notificaciones"
        subtitle={unreadCount > 0 ? `${unreadCount} sin leer` : undefined}
        onBack={() => router.back()}
        rightAction={markAllAction}
      />

      <FlatList
        data={notifications}
        renderItem={renderNotificationItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.brand.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },

  // List
  listContent: {
    paddingBottom: spacing[4],
  },

  // Notification item — minimal, clean layout
  notificationItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingRight: spacing[4],
    paddingVertical: spacing[3],
    backgroundColor: colors.light.background.primary,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.light.border.light,
  },
  notificationItemUnread: {
    backgroundColor: colors.light.background.secondary,
  },

  // Dot column (left margin with unread indicator)
  dotColumn: {
    width: spacing[4],
    alignItems: "center",
    paddingTop: spacing[4],
  },
  unreadDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.brand.primary,
  },

  // Icon circle
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing[3],
  },
  iconCircleActive: {
    backgroundColor: `${colors.brand.primary}12`,
  },
  iconCircleInactive: {
    backgroundColor: colors.light.background.tertiary,
  },

  // Content
  notificationContent: {
    flex: 1,
    gap: 2,
  },
  notificationTitle: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.normal,
    color: colors.light.text.primary,
    lineHeight: 20,
  },
  notificationTitleUnread: {
    fontWeight: typography.fontWeight.semibold,
  },
  notificationBody: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
    lineHeight: 18,
  },
  notificationTime: {
    fontSize: typography.fontSize.xs,
    color: colors.light.text.tertiary,
    marginTop: 2,
  },
});
