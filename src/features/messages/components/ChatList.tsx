/**
 * ChatList Component
 * Lista de chats/conversaciones (versión real)
 */

import React from "react";
import { FlatList, StyleSheet, RefreshControlProps } from "react-native";
import { spacing } from "@/styles/theme";
import type { ChatListItem } from "../types/chat.types";
import { ChatListItemReal } from "./ChatListItemReal";

interface ChatListProps {
  chats: ChatListItem[];
  onPressItem: (chat: ChatListItem) => void;
  refreshControl?: React.ReactElement<RefreshControlProps>;
}

export function ChatList({
  chats,
  onPressItem,
  refreshControl,
}: ChatListProps) {
  return (
    <FlatList
      data={chats}
      keyExtractor={(item) => item.chatId.toString()}
      contentContainerStyle={styles.content}
      renderItem={({ item }) => (
        <ChatListItemReal chat={item} onPress={() => onPressItem(item)} />
      )}
      refreshControl={refreshControl}
    />
  );
}

const styles = StyleSheet.create({
  content: {
    paddingVertical: spacing[2],
  },
});
