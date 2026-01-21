/**
 * Card Component
 * Componente de tarjeta base con sombras y diseño moderno
 */

import React from "react";
import { View, ViewProps, StyleSheet } from "react-native";
import { shadows } from "@/styles/theme";

interface CardProps extends ViewProps {
  children: React.ReactNode;
  elevated?: boolean;
}

export function Card({
  children,
  style,
  elevated = false,
  ...props
}: CardProps) {
  return (
    <View
      style={[styles.card, elevated ? shadows.md : shadows.sm, style]}
      {...props}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "***REMOVED***ffffff",
    borderRadius: 16,
    overflow: "hidden",
  },
});
