/**
 * Chat Route (Admin)
 * Pantalla de chat individual para administradores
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

  console.log("Admin ChatRoute params:", { chatId, type });

  if (!chatId) {
    return null;
  }

  const chatType = type === "reservation" ? "reservations" : "proposals";

  console.log("Admin ChatRoute chatType:", chatType);

  return (
    <View style={styles.container}>
      <ChatScreen chatId={chatId} chatType={chatType} context="admin" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
});
