/**
 * Messages Tab (Player)
 * Pantalla de mensajes para jugadores
 */

import { useState } from "react";
import { View, StyleSheet, TouchableOpacity, Text } from "react-native";
import { colors, spacing } from "@/styles/theme";
import { Header } from "@/components/layout/Header";
import { MessagesListScreen } from "@/features/messages";
import { BANNER_HEIGHT, TAB_BAR_HEIGHT, useAds } from "@/features/ads";

type MessageType = "proposals" | "reservations";

export default function MessagesTab() {
  const [messageType, setMessageType] = useState<MessageType>("proposals");
  const { canShowAds } = useAds();

  return (
    <View style={styles.container}>
      <Header title="Mensajes" context="player" />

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
      </View>

      {/* Contenido según el tipo seleccionado */}
      <View style={[styles.content, canShowAds && { paddingBottom: BANNER_HEIGHT }]}>
        <MessagesListScreen chatType={messageType} context="player" />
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
