/**
 * FixedBottomAction Component
 * Contenedor fijo en la parte inferior para CTAs
 */

import React from "react";
import { View, StyleSheet, ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, spacing, shadows } from "@/styles/theme";

interface FixedBottomActionProps {
  children: React.ReactNode;
  style?: ViewStyle;
  withShadow?: boolean;
}

export function FixedBottomAction({
  children,
  style,
  withShadow = true,
}: FixedBottomActionProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        withShadow && shadows.lg,
        { paddingBottom: Math.max(insets.bottom, spacing[4]) },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.light.surface.primary,
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
    borderTopWidth: 1,
    borderTopColor: colors.light.border.medium,
  },
});
