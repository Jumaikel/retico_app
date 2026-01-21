/**
 * Badge Component
 * Etiqueta/insignia con variantes de color
 */

import React from "react";
import { View, Text, StyleSheet, ViewProps } from "react-native";
import { colors, spacing, typography } from "@/styles/theme";

type BadgeVariant =
  | "warning"
  | "success"
  | "error"
  | "info"
  | "neutral"
  | "pending"
  | "accepted"
  | "rejected"
  | "completed"
  | "cancelled";

type BadgeSize = "sm" | "md" | "lg";

interface BadgeProps extends ViewProps {
  variant?: BadgeVariant;
  size?: BadgeSize;
  children: React.ReactNode;
}

const variantStyles: Record<
  BadgeVariant,
  { backgroundColor: string; color: string }
> = {
  warning: {
    backgroundColor: colors.semantic.warning.bg,
    color: colors.semantic.warning.dark,
  },
  success: {
    backgroundColor: colors.semantic.success.bg,
    color: colors.semantic.success.dark,
  },
  error: {
    backgroundColor: colors.semantic.error.bg,
    color: colors.semantic.error.dark,
  },
  info: {
    backgroundColor: colors.semantic.info.bg,
    color: colors.semantic.info.dark,
  },
  neutral: {
    backgroundColor: colors.light.background.tertiary,
    color: colors.light.text.secondary,
  },
  pending: {
    backgroundColor: colors.semantic.warning.bg,
    color: colors.semantic.warning.dark,
  },
  accepted: {
    backgroundColor: colors.semantic.success.bg,
    color: colors.semantic.success.dark,
  },
  rejected: {
    backgroundColor: colors.semantic.error.bg,
    color: colors.semantic.error.dark,
  },
  completed: {
    backgroundColor: colors.semantic.info.bg,
    color: colors.semantic.info.dark,
  },
  cancelled: {
    backgroundColor: "***REMOVED***f3e8ff",
    color: "***REMOVED***6b21a8",
  },
};

const sizeStyles: Record<
  BadgeSize,
  { paddingHorizontal: number; paddingVertical: number; fontSize: number }
> = {
  sm: {
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1],
    fontSize: typography.fontSize.xs,
  },
  md: {
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1.5],
    fontSize: typography.fontSize.sm,
  },
  lg: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    fontSize: typography.fontSize.base,
  },
};

export function Badge({
  variant = "neutral",
  size = "md",
  children,
  style,
  ...props
}: BadgeProps) {
  const variantStyle = variantStyles[variant];
  const sizeStyle = sizeStyles[size];

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: variantStyle.backgroundColor,
          paddingHorizontal: sizeStyle.paddingHorizontal,
          paddingVertical: sizeStyle.paddingVertical,
        },
        style,
      ]}
      {...props}
    >
      <Text
        style={[
          styles.text,
          {
            color: variantStyle.color,
            fontSize: sizeStyle.fontSize,
          },
        ]}
      >
        {children}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: spacing.radius.full,
    alignSelf: "flex-start",
  },
  text: {
    fontWeight: typography.fontWeight.semibold,
  },
});
