/**
 * MessagesListScreen
 * Pantalla principal de mensajes/inbox
 */

import React from "react";
import { View, StyleSheet, SafeAreaView } from "react-native";
import { useRouter } from "expo-router";
import { colors, spacing } from "@/styles/theme";
import { ChatList } from "../components/ChatList";
import { SearchInput } from "../components/SearchInput";
import { EmptyInboxState } from "../components/EmptyInboxState";
import { useChats } from "../hooks/useChats";
import type { Chat } from "../types";

export function MessagesListScreen() {
  const router = useRouter();
  const { filteredChats, searchQuery, setSearchQuery } = useChats();

  const handlePressChat = (chat: Chat) => {
    router.push(`/messages/${chat.id}`);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.searchWrapper}>
          <SearchInput value={searchQuery} onChangeText={setSearchQuery} />
        </View>

        {filteredChats.length === 0 ? (
          <EmptyInboxState />
        ) : (
          <ChatList chats={filteredChats} onPressItem={handlePressChat} />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
  searchWrapper: {
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
  },
});
