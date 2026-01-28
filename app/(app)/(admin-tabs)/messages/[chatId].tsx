/**
 * Chat Route (Admin)
 * Pantalla de chat individual con mensajes para administradores
 */

import { useLocalSearchParams } from "expo-router";
import { View, StyleSheet } from "react-native";
import { colors } from "@/styles/theme";
import { ChatScreen } from "@/features/messages";

export default function ChatRoute() {
  const { chatId } = useLocalSearchParams<{ chatId: string }>();

  if (!chatId) {
    return null;
  }

  return (
    <View style={styles.container}>
      <ChatScreen chatId={chatId} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
});
