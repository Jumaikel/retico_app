/**
 * ChatListItemReal Component
 * Item de la lista de chats con datos reales
 */

import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { MapPin } from "lucide-react-native";
import type { ChatListItem } from "../types/chat.types";
import { Avatar } from "./Avatar";
import { UnreadBadge } from "./UnreadBadge";
import { formatRelativeTime } from "../utils/formatTime";
import { getInitials } from "../utils/getInitials";

interface ChatListItemRealProps {
  chat: ChatListItem;
  onPress: () => void;
}

export function ChatListItemReal({ chat, onPress }: ChatListItemRealProps) {
  const initials = getInitials(
    `${chat.otherUser.name} ${chat.otherUser.lastName || ""}`.trim(),
  );

  const timeAgo = chat.lastMessageAt
    ? formatRelativeTime(chat.lastMessageAt)
    : "";

  return (
    <Pressable
      style={({ pressed }) => [styles.container, pressed && styles.pressed]}
      onPress={onPress}
    >
      <Avatar
        initials={initials}
        imageUrl={chat.otherUser.avatar || undefined}
        size={52}
      />

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title} numberOfLines={1}>
            {chat.otherUser.name} {chat.otherUser.lastName || ""}
          </Text>
          <Text style={styles.time}>{timeAgo}</Text>
        </View>

        <View style={styles.footer}>
          <Text
            style={[
              styles.lastMessage,
              chat.unreadCount > 0 && styles.lastMessageUnread,
            ]}
            numberOfLines={1}
          >
            {chat.lastMessage || "Sin mensajes aún"}
          </Text>
          <UnreadBadge count={chat.unreadCount} />
        </View>

        {chat.challengeInfo?.courtName && (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
            <MapPin size={12} color={colors.light.text.tertiary} />
            <Text style={styles.courtName} numberOfLines={1}>
              {chat.challengeInfo.courtName}
            </Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
    gap: spacing[3],
    backgroundColor: colors.light.background.primary,
  },
  pressed: {
    backgroundColor: colors.light.surface.secondary,
  },
  content: {
    flex: 1,
    gap: spacing[1],
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing[2],
  },
  title: {
    flex: 1,
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold as any,
    color: colors.light.text.primary,
  },
  time: {
    fontSize: typography.fontSize.xs,
    color: colors.light.text.tertiary,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing[2],
  },
  lastMessage: {
    flex: 1,
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
  },
  lastMessageUnread: {
    fontWeight: typography.fontWeight.medium as any,
    color: colors.light.text.primary,
  },
  courtName: {
    fontSize: typography.fontSize.xs,
    color: colors.light.text.tertiary,
  },
});
