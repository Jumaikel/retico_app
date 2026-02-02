/**
 * Chat Route (Player)
 * Pantalla de chat individual para jugadores
 */

import { useLocalSearchParams } from "expo-router";
import { View, StyleSheet } from "react-native";
import { colors } from "@/styles/theme";
import { ChatScreen } from "@/features/messages";

export default function ChatRoute() {
  const { chatId, type } = useLocalSearchParams<{
    chatId: string;
    type?: string;
  }>();

  console.log("Player ChatRoute params:", { chatId, type });

  if (!chatId) {
    return null;
  }

  const chatType = type === "reservation" ? "reservations" : "proposals";

  console.log("Player ChatRoute chatType:", chatType);

  return (
    <View style={styles.container}>
      <ChatScreen chatId={chatId} chatType={chatType} context="player" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
});
