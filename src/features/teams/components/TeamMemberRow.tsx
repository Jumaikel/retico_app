/**
 * TeamMemberRow Component
 * Row de miembro en tab Miembros
 */

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Settings } from "lucide-react-native";
import { colors, spacing, typography, shadows } from "@/styles/theme";

interface TeamMemberRowProps {
  initials: string;
  fullName: string;
  rating: number;
  matchesPlayed: number;
  position: string;
  isAdmin: boolean;
}

export function TeamMemberRow({
  initials,
  fullName,
  rating,
  matchesPlayed,
  position,
  isAdmin,
}: TeamMemberRowProps) {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>

        <View style={styles.info}>
          <View style={styles.nameRow}>
            <Text style={styles.name} numberOfLines={1}>
              {fullName}
            </Text>
          </View>
          <View style={styles.detailsRow}>
            <View style={styles.rating}>
              <Text style={styles.star}>⭐</Text>
              <Text style={styles.ratingValue}>{rating.toFixed(1)}</Text>
            </View>
            <Text style={styles.dot}>•</Text>
            <Text style={styles.matches}>{matchesPlayed} partidos</Text>
            <Text style={styles.dot}>•</Text>
            <View style={styles.positionBadge}>
              <Text style={styles.positionText}>{position}</Text>
            </View>
          </View>
        </View>

        {isAdmin ? (
          <View style={styles.adminBadge}>
            <Text style={styles.adminText}>Admin</Text>
          </View>
        ) : (
          <View style={styles.settingsButton}>
            <Settings size={16} color={colors.light.text.secondary} />
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.light.background.primary,
    borderRadius: spacing.radius.xl,
    padding: spacing[4],
    ...shadows.sm,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.brand.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: typography.fontSize.md,
    fontWeight: "700",
    color: colors.light.text.onPrimary,
  },
  info: {
    flex: 1,
    minWidth: 0,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    marginBottom: 4,
  },
  name: {
    fontSize: typography.fontSize.sm,
    fontWeight: "700",
    color: colors.light.text.primary,
    flex: 1,
  },
  detailsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    flexWrap: "wrap",
  },
  rating: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  star: {
    fontSize: 12,
  },
  ratingValue: {
    fontSize: typography.fontSize.xs,
    fontWeight: "600",
    color: colors.light.text.primary,
    marginLeft: 4,
  },
  dot: {
    fontSize: typography.fontSize.xs,
    color: colors.light.text.secondary,
  },
  matches: {
    fontSize: typography.fontSize.xs,
    color: colors.light.text.secondary,
  },
  positionBadge: {
    backgroundColor: colors.brand.accent,
    paddingHorizontal: spacing[2],
    paddingVertical: 2,
    borderRadius: spacing.radius.full,
  },
  positionText: {
    fontSize: typography.fontSize.xs,
    fontWeight: "600",
    color: colors.brand.primaryDark,
  },
  adminBadge: {
    backgroundColor: colors.semantic.warning.bg,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    borderRadius: spacing.radius.full,
  },
  adminText: {
    fontSize: typography.fontSize.xs,
    fontWeight: "600",
    color: colors.semantic.warning.dark,
  },
  settingsButton: {
    padding: spacing[2],
  },
});
