/**
 * PlayerStatsRow Component
 * Fila de 3 stats cards (Reservas, Equipos, Partidos)
 * Sin NativeWind - usa StyleSheet con design system
 */

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import type { LucideIcon } from "lucide-react-native";
import { colors, spacing, typography, shadows } from "@/styles/theme";

interface PlayerStatsRowProps {
  stats: {
    reservations: number;
    teams: number;
    matches: number;
  };
  icons: {
    reservations: LucideIcon;
    teams: LucideIcon;
    matches: LucideIcon;
  };
}

export function PlayerStatsRow({ stats, icons }: PlayerStatsRowProps) {
  return (
    <View style={styles.container}>
      <StatCard
        icon={icons.reservations}
        label="Reservas"
        value={stats.reservations}
      />
      <StatCard icon={icons.teams} label="Equipos" value={stats.teams} />
      <StatCard icon={icons.matches} label="Partidos" value={stats.matches} />
    </View>
  );
}

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: number;
}

function StatCard({ icon: Icon, label, value }: StatCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.iconContainer}>
        <Icon size={26} color={colors.brand.primary} />
      </View>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: spacing[3],
    paddingHorizontal: spacing[3],
    marginTop: spacing[4],
  },
  card: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
    borderRadius: spacing[6],
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing[4],
    paddingHorizontal: spacing[3],
    ...shadows.sm,
  },
  iconContainer: {
    marginBottom: spacing[2],
  },
  value: {
    fontSize: typography.fontSize.xl,
    fontWeight: "700",
    color: colors.light.text.primary,
  },
  label: {
    fontSize: typography.fontSize.xs,
    marginTop: spacing[1],
    color: colors.light.text.secondary,
  },
});
