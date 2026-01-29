/**
 * Notifications Screen
 * Centro de notificaciones in-app
 */

import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useRouter } from "expo-router";
import { Bell, BellOff, Check, CheckCheck } from "lucide-react-native";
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

  // Renderizado
  const renderNotificationItem = ({ item }: { item: Notification }) => {
    const isUnread = !item.readAt;

    return (
      <TouchableOpacity
        style={[
          styles.notificationItem,
          isUnread && styles.notificationItemUnread,
        ]}
        onPress={() => handleNotificationPress(item)}
        activeOpacity={0.7}
      >
        <View style={styles.notificationIconContainer}>
          {isUnread ? (
            <Bell size={20} color={colors.brand.primary} />
          ) : (
            <BellOff size={20} color={colors.light.text.tertiary} />
          )}
        </View>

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
            {formatRelativeTime(item.createdAt)}
          </Text>
        </View>

        {isUnread && <View style={styles.unreadDot} />}
      </TouchableOpacity>
    );
  };

  // Loading state
  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Notificaciones</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.brand.primary} />
        </View>
      </View>
    );
  }

  // Empty state
  if (notifications.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Notificaciones</Text>
        </View>
        <View style={styles.emptyContainer}>
          <BellOff size={64} color={colors.light.text.tertiary} />
          <Text style={styles.emptyTitle}>No hay notificaciones</Text>
          <Text style={styles.emptyDescription}>
            Te notificaremos cuando haya novedades
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Notificaciones</Text>
          {unreadCount > 0 && (
            <Text style={styles.headerSubtitle}>{unreadCount} sin leer</Text>
          )}
        </View>

        {unreadCount > 0 && (
          <TouchableOpacity
            style={styles.markAllButton}
            onPress={handleMarkAllAsRead}
            disabled={markAllAsReadMutation.isPending}
          >
            <CheckCheck size={20} color={colors.brand.primary} />
            <Text style={styles.markAllButtonText}>Marcar todas</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Lista */}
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
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing[4],
    paddingTop: spacing[6],
    paddingBottom: spacing[4],
    backgroundColor: colors.light.surface.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
  },
  headerTitle: {
    ...typography.variants.h2,
    color: colors.light.text.primary,
  },
  headerSubtitle: {
    ...typography.variants.caption,
    color: colors.light.text.secondary,
    marginTop: spacing[1],
  },
  markAllButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: 8,
    backgroundColor: colors.light.background.secondary,
  },
  markAllButtonText: {
    ...typography.variants.body,
    color: colors.brand.primary,
    fontWeight: "600",
  },
  listContent: {
    paddingVertical: spacing[2],
  },
  notificationItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
    backgroundColor: colors.light.surface.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
  },
  notificationItemUnread: {
    backgroundColor: colors.light.background.secondary,
  },
  notificationIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.light.background.primary,
    justifyContent: "center",
    alignItems: "center",
    marginRight: spacing[3],
  },
  notificationContent: {
    flex: 1,
    gap: spacing[1],
  },
  notificationTitle: {
    ...typography.variants.body,
    color: colors.light.text.primary,
  },
  notificationTitleUnread: {
    fontWeight: "700",
  },
  notificationBody: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
  },
  notificationTime: {
    ...typography.variants.caption,
    color: colors.light.text.tertiary,
    marginTop: spacing[1],
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.brand.primary,
    marginLeft: spacing[2],
    marginTop: spacing[2],
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: spacing[6],
    gap: spacing[3],
  },
  emptyTitle: {
    ...typography.variants.h3,
    color: colors.light.text.primary,
    textAlign: "center",
  },
  emptyDescription: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    textAlign: "center",
  },
});
