/**
 * Profile Shared Components
 * Componentes compartidos del módulo de perfil
 */

import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ViewProps,
  TextInput,
  TextInputProps,
} from "react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { Card } from "@/components/ui/Card";
import { ChevronRight, LucideIcon } from "lucide-react-native";

// ProfileSection Component
interface ProfileSectionProps {
  title?: string;
  children: React.ReactNode;
  style?: ViewProps["style"];
}

export function ProfileSection({
  title,
  children,
  style,
}: ProfileSectionProps) {
  return (
    <View style={[styles.section, style]}>
      {title && <Text style={styles.sectionTitle}>{title}</Text>}
      <Card style={styles.sectionCard}>{children}</Card>
    </View>
  );
}

// InfoRowItem Component
type InfoTone = "neutral" | "info" | "success" | "warning";

interface InfoRowItemProps {
  icon?: React.ReactNode;
  label?: string;
  value: string;
  tone?: InfoTone;
  style?: ViewProps["style"];
}

const toneStyles: Record<InfoTone, { container: any; text: string }> = {
  neutral: {
    container: {
      backgroundColor: colors.light.surface.primary,
      borderColor: colors.light.border.light,
    },
    text: colors.light.text.primary,
  },
  info: {
    container: {
      backgroundColor: colors.semantic.info.bg,
      borderColor: colors.semantic.info.light,
    },
    text: colors.semantic.info.dark,
  },
  success: {
    container: {
      backgroundColor: colors.semantic.success.bg,
      borderColor: colors.semantic.success.light,
    },
    text: colors.semantic.success.dark,
  },
  warning: {
    container: {
      backgroundColor: colors.semantic.warning.bg,
      borderColor: colors.semantic.warning.light,
    },
    text: colors.semantic.warning.dark,
  },
};

export function InfoRowItem({
  icon,
  label,
  value,
  tone = "neutral",
  style,
}: InfoRowItemProps) {
  const toneStyle = toneStyles[tone];

  return (
    <View style={[styles.infoRow, toneStyle.container, style]}>
      {icon}
      <View style={styles.infoContent}>
        {label && <Text style={styles.infoLabel}>{label}</Text>}
        <Text style={[styles.infoValue, { color: toneStyle.text }]}>
          {value}
        </Text>
      </View>
    </View>
  );
}

// EditableInfoRowItem Component (para edición con borde celeste)
interface EditableInfoRowItemProps extends Omit<TextInputProps, "style"> {
  icon?: React.ReactNode;
  label?: string;
  value: string;
  onChangeText: (text: string) => void;
  style?: ViewProps["style"];
}

export function EditableInfoRowItem({
  icon,
  label,
  value,
  onChangeText,
  style,
  ...textInputProps
}: EditableInfoRowItemProps) {
  return (
    <View style={[styles.infoRow, styles.editableInfoRow, style]}>
      {icon}
      <View style={styles.infoContent}>
        {label && <Text style={styles.infoLabel}>{label}</Text>}
        <TextInput
          style={styles.editableInfoValue}
          value={value}
          onChangeText={onChangeText}
          placeholderTextColor={colors.light.text.tertiary}
          {...textInputProps}
        />
      </View>
    </View>
  );
}

// ProfileMenuItem Component
interface ProfileMenuItemProps {
  icon: LucideIcon;
  label: string;
  value?: string;
  onPress?: () => void;
  isDangerous?: boolean;
  badge?: React.ReactNode;
}

export function ProfileMenuItem({
  icon: Icon,
  label,
  value,
  onPress,
  isDangerous = false,
  badge,
}: ProfileMenuItemProps) {
  const bgColor = isDangerous
    ? colors.semantic.error.bg
    : colors.semantic.info.bg;
  const iconColor = isDangerous
    ? colors.semantic.error.main
    : colors.semantic.info.main;
  const textColor = isDangerous
    ? colors.semantic.error.dark
    : colors.light.text.primary;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.menuItem,
        pressed && styles.menuItemPressed,
      ]}
    >
      <View style={styles.menuItemLeft}>
        <View
          style={[styles.menuItemIconContainer, { backgroundColor: bgColor }]}
        >
          <Icon size={20} color={iconColor} />
        </View>
        <Text style={[styles.menuItemLabel, { color: textColor }]}>
          {label}
        </Text>
        {badge && <View style={{ marginLeft: 8 }}>{badge}</View>}
      </View>
      <View style={styles.menuItemRight}>
        {value && <Text style={styles.menuItemValue}>{value}</Text>}
        <ChevronRight size={20} color={colors.light.text.tertiary} />
      </View>
    </Pressable>
  );
}

// BadgeTag Component
type BadgeVariant = "success" | "warning" | "info" | "default";

interface BadgeTagProps {
  label: string;
  variant?: BadgeVariant;
  icon?: string;
}

const badgeVariantStyles: Record<BadgeVariant, { bg: string; text: string }> = {
  success: {
    bg: colors.semantic.success.bg,
    text: colors.semantic.success.dark,
  },
  warning: {
    bg: colors.semantic.warning.bg,
    text: colors.semantic.warning.dark,
  },
  info: {
    bg: colors.semantic.info.bg,
    text: colors.semantic.info.dark,
  },
  default: {
    bg: colors.light.background.tertiary,
    text: colors.light.text.secondary,
  },
};

export function BadgeTag({ label, variant = "default", icon }: BadgeTagProps) {
  const style = badgeVariantStyles[variant];

  return (
    <View style={[styles.badge, { backgroundColor: style.bg }]}>
      {icon && <Text style={styles.badgeIcon}>{icon}</Text>}
      <Text style={[styles.badgeText, { color: style.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // ProfileSection
  section: {
    gap: spacing[3],
  },
  sectionTitle: {
    ...typography.variants.h6,
    color: colors.light.text.primary,
    paddingHorizontal: spacing[4],
  },
  sectionCard: {
    marginHorizontal: spacing[3],
  },

  // InfoRowItem
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    borderRadius: spacing.radius.lg,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[3],
    borderWidth: 1,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    ...typography.variants.labelSmall,
    color: colors.light.text.secondary,
  },
  infoValue: {
    ...typography.variants.label,
    fontWeight: typography.fontWeight.bold,
  },

  // EditableInfoRowItem
  editableInfoRow: {
    backgroundColor: colors.light.surface.primary,
    borderColor: colors.semantic.info.main, // Borde celeste
  },
  editableInfoValue: {
    ...typography.variants.label,
    fontWeight: typography.fontWeight.bold,
    color: colors.light.text.primary,
    padding: 0, // Remove default padding
    margin: 0,
  },

  // ProfileMenuItem
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
  },
  menuItemPressed: {
    backgroundColor: colors.light.background.secondary,
  },
  menuItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: spacing[3],
  },
  menuItemIconContainer: {
    width: spacing[10],
    height: spacing[10],
    borderRadius: spacing.radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  menuItemLabel: {
    ...typography.variants.body,
    fontWeight: typography.fontWeight.medium,
    flex: 1,
  },
  menuItemRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  menuItemValue: {
    ...typography.variants.bodySmall,
    color: colors.light.text.tertiary,
  },

  // BadgeTag
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: spacing.radius.full,
  },
  badgeIcon: {
    fontSize: typography.fontSize.base,
  },
  badgeText: {
    ...typography.variants.labelSmall,
    fontWeight: typography.fontWeight.medium,
  },
});
