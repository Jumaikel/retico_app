/**
 * ChatMessageBubble Component
 * Burbuja de mensaje individual
 */

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { Avatar } from "./Avatar";
import { formatTime } from "../utils/formatTime";

interface ChatMessageBubbleProps {
  text: string;
  createdAt: string | Date;
  isMine: boolean;
  senderInitials?: string;
  showAvatar?: boolean;
}

export function ChatMessageBubble({
  text,
  createdAt,
  isMine,
  senderInitials,
  showAvatar = false,
}: ChatMessageBubbleProps) {
  const formattedTime = formatTime(createdAt);

  return (
    <View style={[styles.row, isMine ? styles.rowMine : styles.rowOther]}>
      {!isMine && showAvatar && senderInitials ? (
        <View style={styles.avatarContainer}>
          <Avatar initials={senderInitials} size={32} />
        </View>
      ) : !isMine ? (
        <View style={styles.avatarPlaceholder} />
      ) : null}

      <View
        style={[styles.bubble, isMine ? styles.bubbleMine : styles.bubbleOther]}
      >
        <Text
          style={[
            styles.messageText,
            isMine ? styles.textMine : styles.textOther,
          ]}
        >
          {text}
        </Text>
        <Text
          style={[
            styles.timestamp,
            isMine ? styles.timestampMine : styles.timestampOther,
          ]}
        >
          {formattedTime}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    marginVertical: spacing[2],
    paddingHorizontal: spacing[2],
  },
  rowMine: {
    justifyContent: "flex-end",
  },
  rowOther: {
    justifyContent: "flex-start",
    alignItems: "flex-end",
  },
  avatarContainer: {
    marginRight: spacing[2],
    marginBottom: spacing[1],
  },
  avatarPlaceholder: {
    width: 32,
    marginRight: spacing[2],
  },
  bubble: {
    maxWidth: "75%",
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    borderRadius: spacing.radius.lg,
  },
  bubbleMine: {
    backgroundColor: colors.brand.primary,
    borderBottomRightRadius: 4,
  },
  bubbleOther: {
    backgroundColor: colors.light.surface.primary,
    borderWidth: 1,
    borderColor: colors.light.border.light,
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: typography.fontSize.sm,
    lineHeight: 20,
    marginBottom: spacing[1],
  },
  textMine: {
    color: "***REMOVED***ffffff",
  },
  textOther: {
    color: colors.light.text.primary,
  },
  timestamp: {
    fontSize: typography.fontSize.xs,
    marginTop: spacing[1],
  },
  timestampMine: {
    color: "***REMOVED***ffffff",
    opacity: 0.7,
    textAlign: "right",
  },
  timestampOther: {
    color: colors.light.text.secondary,
    textAlign: "left",
  },
});
