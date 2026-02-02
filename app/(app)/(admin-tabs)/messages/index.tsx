/**
 * Messages Tab (Admin)
 * Pantalla de mensajes para administradores
 */

import { useState } from "react";
import { View, StyleSheet, TouchableOpacity, Text } from "react-native";
import { colors, spacing } from "@/styles/theme";
import { Header } from "@/components/layout/Header";
import { MessagesListScreen } from "@/features/messages";
import { AdminRetosScreen } from "@/features/proposals/screens/AdminRetosScreen";

type MessageType = "proposals" | "my_challenges" | "reservations";

export default function MessagesTab() {
  const [messageType, setMessageType] = useState<MessageType>("proposals");

  return (
    <View style={styles.container}>
      <Header title="Mensajes" context="admin" />

      {/* Toggle para cambiar entre tipos de mensajes */}
      <View style={styles.toggleContainer}>
        <TouchableOpacity
          style={[
            styles.toggleButton,
            messageType === "proposals" && styles.toggleButtonActive,
          ]}
          onPress={() => setMessageType("proposals")}
        >
          <Text
            style={[
              styles.toggleText,
              messageType === "proposals" && styles.toggleTextActive,
            ]}
          >
            Propuestas
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.toggleButton,
            messageType === "reservations" && styles.toggleButtonActive,
          ]}
          onPress={() => setMessageType("reservations")}
        >
          <Text
            style={[
              styles.toggleText,
              messageType === "reservations" && styles.toggleTextActive,
            ]}
          >
            Reservas
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.toggleButton,
            messageType === "my_challenges" && styles.toggleButtonActive,
          ]}
          onPress={() => setMessageType("my_challenges")}
        >
          <Text
            style={[
              styles.toggleText,
              messageType === "my_challenges" && styles.toggleTextActive,
            ]}
          >
            Mis Retos
          </Text>
        </TouchableOpacity>
      </View>

      {/* Contenido según el tipo seleccionado */}
      <View style={styles.content}>
        {messageType === "my_challenges" ? (
          <AdminRetosScreen showOnlyMyChallenges />
        ) : (
          <MessagesListScreen
            chatType={
              messageType === "proposals" ? "proposals" : "reservations"
            }
            context="admin"
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
  toggleContainer: {
    flexDirection: "row",
    padding: spacing[3],
    gap: spacing[2],
    backgroundColor: colors.light.surface.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[3],
    borderRadius: 8,
    backgroundColor: colors.light.surface.secondary,
    alignItems: "center",
    justifyContent: "center",
  },
  toggleButtonActive: {
    backgroundColor: colors.brand.primary,
  },
  toggleText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.light.text.secondary,
  },
  toggleTextActive: {
    color: colors.light.surface.primary,
  },
  content: {
    flex: 1,
  },
});
