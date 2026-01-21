/**
 * ChatList Component
 * Lista de conversaciones
 */

import React from "react";
import { View, StyleSheet } from "react-native";
import { spacing } from "@/styles/theme";
import type { Chat } from "../types";
import { ChatListItem } from "./ChatListItem";

interface ChatListProps {
  chats: Chat[];
  onPressItem: (chat: Chat) => void;
}

export function ChatList({ chats, onPressItem }: ChatListProps) {
  return (
    <View style={styles.list}>
      {chats.map((chat, idx) => (
        <ChatListItem
          key={chat.id}
          chat={chat}
          onPress={() => onPressItem(chat)}
          style={idx === chats.length - 1 ? undefined : styles.listItemSpacing}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    width: "100%",
  },
  listItemSpacing: {
    marginBottom: spacing[3],
  },
});
