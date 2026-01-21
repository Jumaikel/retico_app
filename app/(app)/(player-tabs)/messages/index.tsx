/**
 * Messages List Route
 * Muestra la lista de chats del jugador
 */

import { View, StyleSheet } from "react-native";
import { colors } from "@/styles/theme";
import { Header } from "@/components/layout/Header";
import { MessagesListScreen } from "@/features/messages";

export default function MessagesListRoute() {
  return (
    <View style={styles.container}>
      <Header title="Mensajes" context="player" />
      <MessagesListScreen />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
});
