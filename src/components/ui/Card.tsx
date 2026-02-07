/**
 * Card Component
 * Componente de tarjeta base — estilo Instagram/minimalista
 * Soporta variantes, press-handling y padding configurable
 */

import React from "react";
import {
  View,
  ViewProps,
  StyleSheet,
  Pressable,
  PressableProps,
} from "react-native";
import { shadows, spacing, colors } from "@/styles/theme";

interface CardProps extends ViewProps {
  children: React.ReactNode;
  /** Visual variant */
  variant?: "default" | "outlined" | "elevated";
  /** @deprecated Use `variant="elevated"` instead */
  elevated?: boolean;
  /** Padding shortcut */
  padding?: "none" | "sm" | "md" | "lg";
  /** Makes the card pressable */
  onPress?: PressableProps["onPress"];
}

export function Card({
  children,
  style,
  variant = "default",
  elevated = false,
  padding = "none",
  onPress,
  ...props
}: CardProps) {
  const resolvedVariant = elevated ? "elevated" : variant;

  const cardStyle = [
    styles.card,
    resolvedVariant === "elevated" && shadows.md,
    resolvedVariant === "outlined" && styles.outlined,
    resolvedVariant === "default" && shadows.sm,
    padding !== "none" && paddingStyles[padding],
    style,
  ];

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [cardStyle, pressed && styles.pressed]}
        {...(props as any)}
      >
        {children}
      </Pressable>
    );
  }

  return (
    <View style={cardStyle} {...props}>
      {children}
    </View>
  );
}

const paddingStyles = StyleSheet.create({
  sm: { padding: spacing[2] },
  md: { padding: spacing[4] },
  lg: { padding: spacing[6] },
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.light.surface.primary,
    borderRadius: 16,
    overflow: "hidden",
  },
  outlined: {
    borderWidth: 1,
    borderColor: colors.light.border.light,
  },
  pressed: {
    opacity: 0.92,
  },
});
