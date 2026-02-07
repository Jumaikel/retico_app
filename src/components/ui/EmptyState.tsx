/**
 * EmptyState Component
 * Componente reutilizable para estados vacíos — estilo Instagram/minimalista
 * Soporta: icono con fondo circular, emoji, título, mensaje, botón de acción, children
 */

import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ViewStyle,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing, typography } from "@/styles/theme";

interface EmptyStateProps {
  /** Ionicons icon name */
  icon?: keyof typeof Ionicons.glyphMap;
  /** Emoji to display instead of icon */
  emoji?: string;
  /** Custom icon element (e.g., Lucide icon) */
  iconElement?: React.ReactNode;
  /** Title text */
  title: string;
  /** Description text */
  message?: string;
  /** Action button label */
  actionLabel?: string;
  /** Action button callback */
  onAction?: () => void;
  /** Compact mode — less vertical padding */
  compact?: boolean;
  /** Container style override */
  style?: ViewStyle;
  /** Custom content below message */
  children?: React.ReactNode;
}

export function EmptyState({
  icon,
  emoji,
  iconElement,
  title,
  message,
  actionLabel,
  onAction,
  compact = false,
  style,
  children,
}: EmptyStateProps) {
  return (
    <View
      style={[styles.container, compact && styles.containerCompact, style]}
    >
      {/* Icon / Emoji */}
      {emoji ? (
        <Text style={styles.emoji}>{emoji}</Text>
      ) : iconElement ? (
        <View style={styles.iconCircle}>{iconElement}</View>
      ) : icon ? (
        <View style={styles.iconCircle}>
          <Ionicons
            name={icon}
            size={32}
            color={colors.light.text.tertiary}
          />
        </View>
      ) : null}

      {/* Title */}
      <Text style={styles.title}>{title}</Text>

      {/* Message */}
      {message && <Text style={styles.message}>{message}</Text>}

      {/* Custom children */}
      {children}

      {/* Action Button */}
      {actionLabel && onAction && (
        <TouchableOpacity
          style={styles.actionButton}
          onPress={onAction}
          activeOpacity={0.7}
        >
          <Text style={styles.actionLabel}>{actionLabel}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing[8],
    paddingVertical: spacing[12],
  },
  containerCompact: {
    flex: 0,
    paddingVertical: spacing[8],
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.light.background.secondary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing[3],
  },
  emoji: {
    fontSize: 48,
    marginBottom: spacing[3],
  },
  title: {
    ...typography.variants.h3,
    color: colors.light.text.primary,
    marginTop: spacing[2],
    marginBottom: spacing[1],
    textAlign: "center",
  },
  message: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    textAlign: "center",
    maxWidth: 280,
    lineHeight: 20,
  },
  actionButton: {
    marginTop: spacing[5],
    paddingVertical: spacing[2.5],
    paddingHorizontal: spacing[6],
    borderRadius: 20,
    backgroundColor: colors.brand.primary,
  },
  actionLabel: {
    ...typography.variants.bodySmall,
    color: "***REMOVED***ffffff",
    fontWeight: "600",
  },
});
