/**
 * VerifiedBadge Component
 * Insignia para identificar canchas verificadas
 */

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { CheckCircle } from "lucide-react-native";
import { colors, spacing } from "@/styles/theme";

interface VerifiedBadgeProps {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
}

export function VerifiedBadge({
  size = "md",
  showText = false,
}: VerifiedBadgeProps) {
  const iconSize = size === "sm" ? 14 : size === "md" ? 16 : 18;
  const textSize = size === "sm" ? 11 : size === "md" ? 12 : 13;

  return (
    <View style={[styles.container, styles[`container_${size}`]]}>
      <CheckCircle size={iconSize} color="***REMOVED***ffffff" fill="***REMOVED***3b82f6" />
      {showText && (
        <Text style={[styles.text, { fontSize: textSize }]}>Verificada</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "***REMOVED***3b82f6",
    borderRadius: 12,
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1],
    gap: spacing[1],
  },
  container_sm: {
    paddingHorizontal: spacing[1.5],
    paddingVertical: 2,
    borderRadius: 8,
  },
  container_md: {
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1],
    borderRadius: 10,
  },
  container_lg: {
    paddingHorizontal: spacing[2.5],
    paddingVertical: spacing[1.5],
    borderRadius: 12,
  },
  text: {
    color: "***REMOVED***ffffff",
    fontWeight: "700",
    letterSpacing: 0.2,
  },
});
