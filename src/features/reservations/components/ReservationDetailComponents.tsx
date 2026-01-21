/**
 * Reservation Detail Components
 * Componentes para la pantalla de detalle de reserva
 */

import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { BookingStatus } from "../types";
import { statusConfig } from "../constants/bookings";

// SectionCard Component
interface SectionCardProps {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  contentStyle?: any;
}

export function SectionCard({
  title,
  icon,
  children,
  contentStyle,
}: SectionCardProps) {
  return (
    <Card style={styles.sectionCard}>
      <View style={styles.sectionHeader}>
        {icon}
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      <View style={[styles.sectionContent, contentStyle]}>{children}</View>
    </Card>
  );
}

// StatusBadge Component
interface StatusBadgeProps {
  status: BookingStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <Badge variant={status} size="md">
      {config?.label ?? status}
    </Badge>
  );
}

// ActionButton Component
type ActionTone = "primary" | "warning" | "neutral";

interface ActionButtonProps {
  label: string;
  tone?: ActionTone;
  onPress?: () => void;
}

const actionToneStyles: Record<
  ActionTone,
  { borderColor: string; backgroundColor: string; textColor: string }
> = {
  primary: {
    borderColor: colors.brand.primary,
    backgroundColor: colors.light.surface.primary,
    textColor: colors.brand.primary,
  },
  warning: {
    borderColor: colors.semantic.warning.light,
    backgroundColor: colors.semantic.warning.bg,
    textColor: colors.semantic.warning.dark,
  },
  neutral: {
    borderColor: colors.light.border.medium,
    backgroundColor: colors.light.surface.primary,
    textColor: colors.light.text.primary,
  },
};

export function ActionButton({
  label,
  tone = "primary",
  onPress,
}: ActionButtonProps) {
  const toneStyle = actionToneStyles[tone];

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionButton,
        {
          borderColor: toneStyle.borderColor,
          backgroundColor: toneStyle.backgroundColor,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <Text style={[styles.actionButtonText, { color: toneStyle.textColor }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // SectionCard
  sectionCard: {
    padding: spacing[4],
    borderWidth: 1,
    borderColor: colors.light.border.light,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    marginBottom: spacing[3],
  },
  sectionTitle: {
    ...typography.variants.label,
    color: colors.light.text.primary,
  },
  sectionContent: {
    gap: spacing[3],
  },

  // ActionButton
  actionButton: {
    width: "100%",
    paddingVertical: spacing[3],
    borderRadius: spacing.radius.lg,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  actionButtonText: {
    ...typography.variants.label,
    fontWeight: typography.fontWeight.semibold,
  },
});
