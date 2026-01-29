/**
 * NotificationBadge Component
 * Muestra un badge con el contador de notificaciones no leídas
 */

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { colors, typography } from "@/styles/theme";

interface NotificationBadgeProps {
  count: number;
  size?: "small" | "medium";
}

export function NotificationBadge({
  count,
  size = "medium",
}: NotificationBadgeProps) {
  if (count === 0) return null;

  const displayCount = count > 99 ? "99+" : count.toString();
  const isSmall = size === "small";

  return (
    <View style={[styles.badge, isSmall && styles.badgeSmall]}>
      <Text style={[styles.badgeText, isSmall && styles.badgeTextSmall]}>
        {displayCount}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.semantic.error.main,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 6,
  },
  badgeSmall: {
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 4,
  },
  badgeText: {
    ...typography.variants.caption,
    color: colors.light.surface.primary,
    fontSize: 11,
    fontWeight: "700",
    lineHeight: 12,
  },
  badgeTextSmall: {
    fontSize: 9,
    lineHeight: 10,
  },
});
