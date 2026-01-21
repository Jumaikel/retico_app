/**
 * UnreadBadge Component
 * Badge para mostrar mensajes no leídos
 */

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { colors, spacing, typography } from "@/styles/theme";

interface UnreadBadgeProps {
  count: number;
}

export function UnreadBadge({ count }: UnreadBadgeProps) {
  if (!count) return null;

  return (
    <View style={styles.badge}>
      <Text style={styles.text}>{count}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    minWidth: 20,
    height: 20,
    paddingHorizontal: spacing[2],
    borderRadius: 9999,
    backgroundColor: colors.brand.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    color: "***REMOVED***ffffff",
    fontSize: typography.fontSize.xs,
    fontWeight: "600",
  },
});
