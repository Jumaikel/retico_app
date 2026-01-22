/**
 * TeamCard Component
 * Card de equipo para la lista
 */

import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { colors, spacing, typography, shadows } from "@/styles/theme";
import type { TeamWithStats } from "../hooks/usePlayerTeamsList";

interface TeamCardProps extends TeamWithStats {
  onPress: () => void;
}

export function TeamCard({
  emoji,
  name,
  sportName,
  membersCount,
  wins,
  rating,
  onPress,
}: TeamCardProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.container, pressed && styles.pressed]}
    >
      {/* Banner */}
      <View style={styles.banner} />

      {/* Content */}
      <View style={styles.content}>
        {/* Emoji Box */}
        <View style={styles.emojiBox}>
          <Text style={styles.emoji}>{emoji}</Text>
        </View>

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.name} numberOfLines={1}>
              {name}
            </Text>
            <Text style={styles.sport}>{sportName}</Text>
          </View>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Activo</Text>
          </View>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{membersCount}</Text>
            <Text style={styles.statLabel}>Miembros</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{wins}</Text>
            <Text style={styles.statLabel}>Victorias</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{rating.toFixed(1)}</Text>
            <Text style={styles.statLabel}>Rating</Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.avatarsRow}>
            {[...Array(Math.min(membersCount, 3))].map((_, i) => (
              <View
                key={i}
                style={[styles.avatar, i > 0 && styles.avatarOverlap]}
              >
                <Text style={styles.avatarText}>
                  {String.fromCharCode(65 + i)}
                </Text>
              </View>
            ))}
            {membersCount > 3 && (
              <View
                style={[
                  styles.avatar,
                  styles.avatarOverlap,
                  styles.avatarExtra,
                ]}
              >
                <Text style={styles.avatarExtraText}>+{membersCount - 3}</Text>
              </View>
            )}
          </View>
          <View style={styles.button}>
            <Text style={styles.buttonText}>Ver equipo</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.light.background.primary,
    borderRadius: spacing.radius.xl,
    overflow: "hidden",
    ...shadows.sm,
  },
  pressed: {
    opacity: 0.9,
  },
  banner: {
    height: 96,
    backgroundColor: colors.brand.primary,
  },
  content: {
    padding: spacing[4],
    marginTop: -32,
  },
  emojiBox: {
    width: 64,
    height: 64,
    borderRadius: spacing.radius.xl,
    backgroundColor: colors.light.background.primary,
    borderWidth: 4,
    borderColor: colors.light.background.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing[3],
    ...shadows.md,
  },
  emoji: {
    fontSize: 32,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: spacing[3],
  },
  headerText: {
    flex: 1,
  },
  name: {
    fontSize: typography.fontSize.lg,
    fontWeight: "700",
    color: colors.light.text.primary,
    marginBottom: 4,
  },
  sport: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
  },
  badge: {
    backgroundColor: colors.semantic.success.bg,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    borderRadius: spacing.radius.full,
  },
  badgeText: {
    fontSize: typography.fontSize.xs,
    fontWeight: "600",
    color: colors.semantic.success.dark,
  },
  statsRow: {
    flexDirection: "row",
    gap: spacing[4],
    marginBottom: spacing[4],
  },
  statItem: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  statValue: {
    fontSize: typography.fontSize.xl,
    fontWeight: "700",
    color: colors.brand.primary,
  },
  statLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.light.text.secondary,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: spacing[3],
    borderTopWidth: 1,
    borderTopColor: colors.light.border.light,
  },
  avatarsRow: {
    flexDirection: "row",
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.light.background.primary,
    backgroundColor: colors.brand.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarOverlap: {
    marginLeft: -8,
  },
  avatarText: {
    fontSize: typography.fontSize.xs,
    fontWeight: "700",
    color: colors.light.text.onPrimary,
  },
  avatarExtra: {
    backgroundColor: colors.light.background.tertiary,
  },
  avatarExtraText: {
    fontSize: typography.fontSize.xs,
    fontWeight: "700",
    color: colors.light.text.secondary,
  },
  button: {
    backgroundColor: colors.brand.primary,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    borderRadius: spacing.radius.lg,
  },
  buttonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: "600",
    color: colors.light.text.onPrimary,
  },
});
