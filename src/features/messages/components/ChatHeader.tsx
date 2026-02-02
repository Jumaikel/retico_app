/**
 * ChatHeader Component
 * Header del chat con info del contacto
 */

import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { ArrowLeft, MoreHorizontal, Star } from "lucide-react-native";
import { colors, spacing, typography, shadows } from "@/styles/theme";
import { Avatar } from "./Avatar";

interface ChatHeaderProps {
  title: string;
  subtitle?: string;
  avatarInitials?: string;
  avatarUrl?: string | null;
  online?: boolean;
  rating?: number | null;
  onPressBack?: () => void;
}

export function ChatHeader({
  title,
  subtitle,
  avatarInitials,
  avatarUrl,
  online,
  rating,
  onPressBack,
}: ChatHeaderProps) {
  const fallbackInitials =
    title
      .split(" ")
      .filter(Boolean)
      .map((w) => w[0])
      .join("") || "CM";

  return (
    <View style={styles.container}>
      <Pressable onPress={onPressBack} style={styles.iconButton}>
        <ArrowLeft size={22} color={colors.light.text.secondary} />
      </Pressable>
      <Avatar
        initials={avatarInitials ?? fallbackInitials}
        imageUrl={avatarUrl || undefined}
        size={44}
        online={online}
      />
      <View style={styles.info}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{title}</Text>
          {rating !== null && rating !== undefined && rating > 0 && (
            <View style={styles.ratingContainer}>
              <Star size={14} color={colors.semantic.warning.main} fill={colors.semantic.warning.main} />
              <Text style={styles.ratingText}>{rating.toFixed(1)}</Text>
            </View>
          )}
        </View>
        {subtitle ? (
          <View style={styles.subtitleRow}>
            <View
              style={[
                styles.dot,
                online ? styles.dotOnline : styles.dotOffline,
              ]}
            />
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>
        ) : null}
      </View>
      <Pressable style={styles.iconButton}>
        <MoreHorizontal size={22} color={colors.light.text.secondary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.light.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[3],
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    ...shadows.sm,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: spacing.radius.full,
    backgroundColor: colors.light.surface.secondary,
    alignItems: "center",
    justifyContent: "center",
  },
  info: {
    flex: 1,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  title: {
    fontSize: typography.fontSize.md,
    fontWeight: "700",
    color: colors.light.text.primary,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
    paddingHorizontal: spacing[2],
    paddingVertical: 2,
    backgroundColor: colors.semantic.warning.light,
    borderRadius: spacing.radius.sm,
  },
  ratingText: {
    fontSize: typography.fontSize.xs,
    fontWeight: "600",
    color: colors.semantic.warning.dark,
  },
  subtitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
    marginTop: spacing[1],
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 9999,
  },
  dotOnline: {
    backgroundColor: colors.semantic.success.main,
  },
  dotOffline: {
    backgroundColor: colors.light.border.medium,
  },
  subtitle: {
    fontSize: typography.fontSize.xs,
    color: "***REMOVED***16a34a",
    fontWeight: "600",
  },
});
