/**
 * LoadingState Component
 * Componente reutilizable para estados de carga
 */

import React from "react";
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
} from "react-native";
import { colors, spacing, typography } from "@/styles/theme";

interface LoadingStateProps {
  message?: string;
  color?: string;
  size?: "small" | "large";
  style?: ViewStyle;
}

export function LoadingState({
  message,
  color = colors.brand.primary,
  size = "large",
  style,
}: LoadingStateProps) {
  return (
    <View style={[styles.container, style]}>
      <ActivityIndicator size={size} color={color} />
      {message && <Text style={styles.message}>{message}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing[10],
  },
  message: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    marginTop: spacing[3],
    textAlign: "center",
  },
});
