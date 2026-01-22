/**
 * TeamMatchRow Component
 * Row de partido para tab Historial
 */

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { colors, spacing, typography, shadows } from "@/styles/theme";

interface TeamMatchRowProps {
  opponent: string;
  date: string;
  result: "win" | "loss" | "draw";
  score: string;
}

export function TeamMatchRow({
  opponent,
  date,
  result,
  score,
}: TeamMatchRowProps) {
  const resultConfig = {
    win: {
      bg: colors.semantic.success.bg,
      text: colors.semantic.success.dark,
      label: "Victoria",
    },
    loss: {
      bg: colors.semantic.error.bg,
      text: colors.semantic.error.dark,
      label: "Derrota",
    },
    draw: {
      bg: colors.semantic.info.bg,
      text: colors.semantic.info.dark,
      label: "Empate",
    },
  };

  const config = resultConfig[result];

  return (
    <View style={styles.container}>
      <View style={styles.leftContent}>
        <Text style={styles.opponent}>{opponent}</Text>
        <Text style={styles.date}>{date}</Text>
      </View>
      <View style={styles.rightContent}>
        <Text style={styles.score}>{score}</Text>
        <View style={[styles.badge, { backgroundColor: config.bg }]}>
          <Text style={[styles.badgeText, { color: config.text }]}>
            {config.label}
          </Text>
        </View>
      </View>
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
  leftContent: {
    flex: 1,
  },
  opponent: {
    fontSize: typography.fontSize.md,
    fontWeight: "700",
    color: colors.light.text.primary,
    marginBottom: 4,
  },
  date: {
    fontSize: typography.fontSize.xs,
    color: colors.light.text.secondary,
  },
  rightContent: {
    alignItems: "flex-end",
    gap: spacing[1],
  },
  score: {
    fontSize: typography.fontSize.lg,
    fontWeight: "700",
    color: colors.light.text.primary,
  },
  badge: {
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    borderRadius: spacing.radius.full,
  },
  badgeText: {
    fontSize: typography.fontSize.xs,
    fontWeight: "600",
  },
});
