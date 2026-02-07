/**
 * MessageList Component
 * Lista de mensajes en el chat (versión real)
 */

import React, { useRef, useEffect } from "react";
import { FlatList, StyleSheet, View, Text } from "react-native";
import { spacing, colors, typography } from "@/styles/theme";
import { EmptyState } from "@/components/ui/EmptyState";
import type { ChatMessage } from "../types/chat.types";
import { ChatMessageBubble } from "./ChatMessageBubble";
import { formatDateSeparator } from "../utils/formatTime";

interface MessageListProps {
  messages: ChatMessage[];
  currentUserId: number;
}

interface MessageGroup {
  date: string;
  messages: ChatMessage[];
}

function groupMessagesByDate(messages: ChatMessage[]): MessageGroup[] {
  const groups: Map<string, ChatMessage[]> = new Map();

  for (const message of messages) {
    const date = new Date(message.date).toDateString();
    const existing = groups.get(date) || [];
    groups.set(date, [...existing, message]);
  }

  return Array.from(groups.entries()).map(([date, msgs]) => ({
    date,
    messages: msgs,
  }));
}

export function MessageList({ messages, currentUserId }: MessageListProps) {
  const flatListRef = useRef<FlatList>(null);

  // Scroll al final cuando llegan nuevos mensajes
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages.length]);

  if (messages.length === 0) {
    return (
      <EmptyState
        icon="chatbubble-ellipses-outline"
        title="No hay mensajes aún"
        message="¡Envía el primer mensaje!"
      />
    );
  }

  const groupedMessages = groupMessagesByDate(messages);

  // Flatten para FlatList
  type FlatDataItem =
    | { type: "separator"; date: string }
    | { type: "message"; data: ChatMessage };

  const flatData: FlatDataItem[] = [];

  for (const group of groupedMessages) {
    flatData.push({ type: "separator", date: group.date });
    for (const msg of group.messages) {
      flatData.push({ type: "message", data: msg });
    }
  }

  return (
    <FlatList
      ref={flatListRef}
      data={flatData}
      keyExtractor={(item, index) =>
        item.type === "separator" ? `sep-${item.date}` : `msg-${item.data.id}`
      }
      contentContainerStyle={styles.content}
      renderItem={({ item }) => {
        if (item.type === "separator") {
          return (
            <View style={styles.dateSeparator}>
              <View style={styles.dateLine} />
              <Text style={styles.dateText}>
                {formatDateSeparator(item.date)}
              </Text>
              <View style={styles.dateLine} />
            </View>
          );
        }

        const message = item.data;
        const isMine = message.userId === currentUserId;

        return (
          <ChatMessageBubble
            text={message.message}
            createdAt={message.date}
            isMine={isMine}
            showAvatar={!isMine}
          />
        );
      }}
      onContentSizeChange={() => {
        flatListRef.current?.scrollToEnd({ animated: false });
      }}
    />
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing[1],
    paddingVertical: spacing[2],
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: spacing[6],
  },
  emptyText: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.medium as any,
    color: colors.light.text.secondary,
  },
  emptySubtext: {
    marginTop: spacing[2],
    fontSize: typography.fontSize.sm,
    color: colors.light.text.tertiary,
  },
  dateSeparator: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: spacing[4],
    paddingHorizontal: spacing[4],
  },
  dateLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.light.border.light,
  },
  dateText: {
    marginHorizontal: spacing[3],
    fontSize: typography.fontSize.xs,
    color: colors.light.text.tertiary,
  },
});
