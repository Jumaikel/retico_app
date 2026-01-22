/**
 * SummaryStats Component
 * Fila de estadísticas con separadores
 */

import React from "react";
import { View, Text, StyleSheet, ViewStyle } from "react-native";
import { colors, spacing, typography } from "@/styles/theme";

interface StatItem {
  value: string | number;
  label: string;
}

interface SummaryStatsProps {
  stats: StatItem[];
  style?: ViewStyle;
}

export function SummaryStats({ stats, style }: SummaryStatsProps) {
  return (
    <View style={[styles.container, style]}>
      {stats.map((stat, index) => (
        <React.Fragment key={stat.label}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stat.value}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
          </View>
          {index < stats.length - 1 && <View style={styles.separator} />}
        </React.Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingVertical: spacing[4],
    backgroundColor: colors.light.surface.primary,
    borderRadius: 12,
  },
  statItem: {
    alignItems: "center",
    flex: 1,
  },
  statValue: {
    ...typography.variants.h3,
    color: colors.brand.primary,
    marginBottom: spacing[1],
  },
  statLabel: {
    ...typography.variants.label,
    color: colors.light.text.secondary,
  },
  separator: {
    width: 1,
    height: 40,
    backgroundColor: colors.light.border.medium,
  },
});
