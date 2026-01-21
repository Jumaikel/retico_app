/**
 * MessageList Component
 * Lista de mensajes en el chat
 */

import React from "react";
import { FlatList, StyleSheet } from "react-native";
import { spacing } from "@/styles/theme";
import type { Message } from "../types";
import { ChatMessageBubble } from "./ChatMessageBubble";
import { getInitials } from "../utils/getInitials";

interface MessageListProps {
  messages: Message[];
  currentUserId?: string;
}

export function MessageList({
  messages,
  currentUserId = "9999",
}: MessageListProps) {
  return (
    <FlatList
      data={messages}
      keyExtractor={(m) => m.id}
      contentContainerStyle={styles.content}
      renderItem={({ item }) => {
        const isMine = item.senderId === currentUserId;
        const senderInitials = item.senderName
          ? getInitials(item.senderName)
          : undefined;

        return (
          <ChatMessageBubble
            text={item.text || ""}
            createdAt={item.createdAt}
            isMine={isMine}
            senderInitials={senderInitials}
            showAvatar={!isMine}
          />
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing[1],
    paddingVertical: spacing[2],
  },
});
