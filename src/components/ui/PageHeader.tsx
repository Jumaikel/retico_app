/**
 * PageHeader Component
 * Encabezado de página con título y subtítulo opcional
 */

import React from "react";
import { View, Text, StyleSheet, ViewStyle } from "react-native";
import { colors, spacing, typography } from "@/styles/theme";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  style?: ViewStyle;
}

export function PageHeader({ title, subtitle, style }: PageHeaderProps) {
  return (
    <View style={[styles.container, style]}>
      <Text style={styles.title}>{title}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing[4],
    paddingTop: spacing[2],
    paddingBottom: spacing[4],
  },
  title: {
    ...typography.variants.h2,
    color: colors.light.text.primary,
    marginBottom: spacing[1],
  },
  subtitle: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
  },
});
