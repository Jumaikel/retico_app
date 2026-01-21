/**
 * QuickActionCard Component
 * Card de acción rápida (Buscar/Crear equipo)
 */

import React from "react";
import { Text, StyleSheet, Pressable } from "react-native";
import { colors, spacing, typography, shadows } from "@/styles/theme";

interface QuickActionCardProps {
  emoji: string;
  label: string;
  onPress: () => void;
}

export function QuickActionCard({
  emoji,
  label,
  onPress,
}: QuickActionCardProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.container, pressed && styles.pressed]}
    >
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
    padding: spacing[4],
    borderRadius: spacing.radius.xl,
    alignItems: "center",
    ...shadows.sm,
  },
  pressed: {
    opacity: 0.8,
  },
  emoji: {
    fontSize: 48,
    marginBottom: spacing[2],
  },
  label: {
    fontSize: typography.fontSize.sm,
    fontWeight: "600",
    color: colors.light.text.primary,
  },
});
