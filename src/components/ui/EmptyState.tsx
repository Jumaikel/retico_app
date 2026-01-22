/**
 * EmptyState Component
 * Componente reutilizable para estados vacíos
 */

import React from "react";
import { View, Text, StyleSheet, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing, typography } from "@/styles/theme";

interface EmptyStateProps {
  icon?: keyof typeof Ionicons.glyphMap;
  emoji?: string;
  title: string;
  message?: string;
  style?: ViewStyle;
}

export function EmptyState({
  icon,
  emoji,
  title,
  message,
  style,
}: EmptyStateProps) {
  return (
    <View style={[styles.container, style]}>
      {emoji ? (
        <Text style={styles.emoji}>{emoji}</Text>
      ) : icon ? (
        <Ionicons name={icon} size={64} color={colors.light.text.tertiary} />
      ) : null}
      <Text style={styles.title}>{title}</Text>
      {message && <Text style={styles.message}>{message}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing[8],
    paddingVertical: spacing[10],
  },
  emoji: {
    fontSize: 64,
    marginBottom: spacing[2],
  },
  title: {
    ...typography.variants.h3,
    color: colors.light.text.primary,
    marginTop: spacing[4],
    marginBottom: spacing[2],
    textAlign: "center",
  },
  message: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    textAlign: "center",
    maxWidth: 280,
  },
});
