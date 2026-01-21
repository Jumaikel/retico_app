/**
 * PlayerActionItem Component
 * Item de acción en lista (Configuración, Mis reseñas, Logros, Cerrar sesión)
 * Sin NativeWind - usa StyleSheet con design system
 */

import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import type { LucideIcon } from "lucide-react-native";
import { ChevronRight } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";

interface PlayerActionItemProps {
  icon: LucideIcon;
  label: string;
  badge?: string;
  onPress?: () => void;
  isDangerous?: boolean;
}

export function PlayerActionItem({
  icon: Icon,
  label,
  badge,
  onPress,
  isDangerous = false,
}: PlayerActionItemProps) {
  const iconColor = isDangerous
    ? colors.semantic.error.main
    : colors.brand.primary;
  const bgColor = isDangerous
    ? colors.semantic.error.bg
    : colors.semantic.info.bg;
  const textColor = isDangerous
    ? colors.semantic.error.main
    : colors.light.text.primary;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.container, pressed && styles.pressed]}
    >
      <View style={styles.content}>
        <View style={[styles.iconBox, { backgroundColor: bgColor }]}>
          <Icon size={20} color={iconColor} />
        </View>
        <Text style={[styles.label, { color: textColor }]}>{label}</Text>
      </View>
      <View style={styles.rightContent}>
        {badge && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badge}</Text>
          </View>
        )}
        {onPress && <ChevronRight size={20} color={iconColor} />}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
  },
  pressed: {
    backgroundColor: colors.light.background.secondary,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: spacing[3],
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: spacing[2],
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontSize: typography.fontSize.md,
    fontWeight: "500",
    flex: 1,
  },
  rightContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  badge: {
    backgroundColor: colors.semantic.warning.bg,
    borderRadius: 999,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
  },
  badgeText: {
    fontSize: typography.fontSize.xs,
    fontWeight: "600",
    color: colors.semantic.warning.dark,
  },
});
