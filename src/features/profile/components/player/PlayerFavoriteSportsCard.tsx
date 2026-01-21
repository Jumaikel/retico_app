/**
 * PlayerFavoriteSportsCard Component
 * Card "Deportes favoritos" con chips/badges
 * Sin NativeWind - usa StyleSheet con design system
 */

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { colors, spacing, typography, shadows } from "@/styles/theme";

interface Sport {
  id: number;
  name: string;
}

interface PlayerFavoriteSportsCardProps {
  sports: Sport[];
}

export function PlayerFavoriteSportsCard({
  sports,
}: PlayerFavoriteSportsCardProps) {
  if (sports.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Deportes favoritos</Text>
      <View style={styles.card}>
        <View style={styles.chipsContainer}>
          {sports.map((sport) => (
            <View key={sport.id} style={styles.chip}>
              <Text style={styles.chipText}>{sport.name}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: spacing[3],
    marginTop: spacing[4],
  },
  title: {
    fontSize: typography.fontSize.lg,
    fontWeight: "700",
    color: colors.light.text.primary,
    marginBottom: spacing[3],
    paddingHorizontal: spacing[1],
  },
  card: {
    backgroundColor: colors.light.background.primary,
    borderRadius: spacing[6],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
    ...shadows.sm,
  },
  chipsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing[2],
  },
  chip: {
    backgroundColor: colors.semantic.info.bg,
    borderRadius: 999,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
  },
  chipText: {
    fontSize: typography.fontSize.sm,
    fontWeight: "600",
    color: colors.brand.primary,
  },
});
