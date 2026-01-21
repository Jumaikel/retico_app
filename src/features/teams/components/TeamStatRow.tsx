/**
 * TeamStatRow Component
 * Row de estadística para tab Estadísticas
 */

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import type { LucideIcon } from "lucide-react-native";
import { colors, spacing, typography, shadows } from "@/styles/theme";

interface TeamStatRowProps {
  icon: LucideIcon;
  label: string;
  value: number;
}

export function TeamStatRow({ icon: Icon, label, value }: TeamStatRowProps) {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconBox}>
          <Icon size={20} color={colors.brand.primary} />
        </View>
        <Text style={styles.label}>{label}</Text>
      </View>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.light.background.primary,
    borderRadius: spacing.radius.xl,
    padding: spacing[4],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    ...shadows.sm,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: spacing.radius.lg,
    backgroundColor: colors.brand.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontSize: typography.fontSize.md,
    fontWeight: "500",
    color: colors.light.text.primary,
  },
  value: {
    fontSize: typography.fontSize["2xl"],
    fontWeight: "700",
    color: colors.brand.primary,
  },
});
