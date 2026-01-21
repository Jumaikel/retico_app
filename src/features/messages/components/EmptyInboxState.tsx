/**
 * EmptyInboxState Component
 * Estado vacío para la bandeja de mensajes
 */

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { MessageCircle } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";

export function EmptyInboxState() {
  return (
    <View style={styles.container}>
      <View style={styles.iconWrapper}>
        <MessageCircle size={48} color={colors.brand.primary} />
      </View>
      <Text style={styles.title}>No hay mensajes</Text>
      <Text style={styles.subtitle}>
        Aún no tienes conversaciones. Conecta con otros jugadores desde las
        propuestas o reservas.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing[10],
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[3],
  },
  iconWrapper: {
    width: 72,
    height: 72,
    borderRadius: spacing.radius.xl,
    backgroundColor: colors.light.surface.secondary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.light.border.light,
  },
  title: {
    fontSize: typography.fontSize.lg,
    fontWeight: "700",
    color: colors.light.text.primary,
  },
  subtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
    textAlign: "center",
    paddingHorizontal: spacing[8],
  },
});
