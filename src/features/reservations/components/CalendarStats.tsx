/**
 * Calendar Stats Component
 * Muestra estadísticas resumidas de las reservas
 */

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Card } from "@/components/ui/Card";
import { colors, spacing, typography } from "@/styles/theme";
import type { CalendarStats } from "@/types/entities/booking";

interface CalendarStatsProps {
  stats: CalendarStats;
}

export function CalendarStatsView({ stats }: CalendarStatsProps) {
  return (
    <View style={styles.container}>
      <Card style={[styles.statCard, styles.totalCard]}>
        <Text style={[styles.statValue, styles.totalValue]}>{stats.total}</Text>
        <Text style={[styles.statLabel, styles.totalLabel]}>Total</Text>
      </Card>

      <Card style={[styles.statCard, styles.confirmedCard]}>
        <Text style={[styles.statValue, styles.confirmedValue]}>
          {stats.confirmed}
        </Text>
        <Text style={[styles.statLabel, styles.confirmedLabel]}>
          Confirmadas
        </Text>
      </Card>

      <Card style={[styles.statCard, styles.pendingCard]}>
        <Text style={[styles.statValue, styles.pendingValue]}>
          {stats.pending}
        </Text>
        <Text style={[styles.statLabel, styles.pendingLabel]}>Pendientes</Text>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: spacing[3],
  },
  statCard: {
    flex: 1,
    padding: spacing[3],
    alignItems: "center",
    borderWidth: 2,
  },
  totalCard: {
    borderColor: colors.semantic.info.main,
    backgroundColor: colors.semantic.info.bg,
  },
  confirmedCard: {
    borderColor: colors.semantic.success.main,
    backgroundColor: colors.semantic.success.bg,
  },
  pendingCard: {
    borderColor: colors.semantic.warning.main,
    backgroundColor: colors.semantic.warning.bg,
  },
  statValue: {
    ...typography.variants.h2,
    fontWeight: "700",
  },
  totalValue: {
    color: colors.semantic.info.dark,
  },
  confirmedValue: {
    color: colors.semantic.success.dark,
  },
  pendingValue: {
    color: colors.semantic.warning.dark,
  },
  statLabel: {
    ...typography.variants.caption,
    marginTop: spacing[1],
  },
  totalLabel: {
    color: colors.semantic.info.dark,
  },
  confirmedLabel: {
    color: colors.semantic.success.dark,
  },
  pendingLabel: {
    color: colors.semantic.warning.dark,
  },
});
