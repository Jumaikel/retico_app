/**
 * ChatListItem Component
 * Item de la lista de conversaciones
 */

import React from "react";
import { View, Text, Pressable, StyleSheet, ViewStyle } from "react-native";
import { colors, spacing, typography, shadows } from "@/styles/theme";
import type { Chat } from "../types";
import { Avatar } from "./Avatar";
import { UnreadBadge } from "./UnreadBadge";
import { formatRelativeTime } from "../utils/formatTime";

interface ChatListItemProps {
  chat: Chat;
  onPress?: () => void;
  style?: ViewStyle;
}

export function ChatListItem({ chat, onPress, style }: ChatListItemProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        pressed && styles.cardPressed,
        style,
      ]}
    >
      <View style={styles.row}>
        <Avatar initials={chat.avatarInitials} online={chat.isOnline} />
        <View style={styles.content}>
          <View style={styles.titleRow}>
            <Text style={styles.title} numberOfLines={1}>
              {chat.title}
            </Text>
            <Text style={styles.time}>
              {formatRelativeTime(chat.lastMessageAt)}
            </Text>
          </View>
          <Text style={styles.preview} numberOfLines={1}>
            {chat.lastMessage}
          </Text>
        </View>
        <UnreadBadge count={chat.unreadCount} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.light.surface.primary,
    borderRadius: spacing.radius.lg,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[3],
    borderWidth: 1,
    borderColor: colors.light.border.light,
    ...shadows.sm,
  },
  cardPressed: {
    opacity: 0.92,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
  },
  content: {
    flex: 1,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing[2],
  },
  title: {
    fontSize: typography.fontSize.md,
    fontWeight: "700",
    color: colors.light.text.primary,
    flexShrink: 1,
  },
  time: {
    fontSize: typography.fontSize.xs,
    color: colors.light.text.secondary,
    flexShrink: 0,
  },
  preview: {
    marginTop: spacing[1],
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
  },
});
