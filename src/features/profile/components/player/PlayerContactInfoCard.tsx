/**
 * PlayerContactInfoCard Component
 * Card "Información de contacto" con email, teléfono y ubicación
 * Sin NativeWind - usa StyleSheet con design system
 */

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import type { LucideIcon } from "lucide-react-native";
import { colors, spacing, typography, shadows } from "@/styles/theme";

interface PlayerContactInfoCardProps {
  email: string;
  phone?: string | null;
  location?: string;
  icons: {
    email: LucideIcon;
    phone: LucideIcon;
    location: LucideIcon;
  };
}

export function PlayerContactInfoCard({
  email,
  phone,
  location,
  icons,
}: PlayerContactInfoCardProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Información de contacto</Text>
      <View style={styles.card}>
        <ContactRow icon={icons.email} label="Email" value={email} />
        {phone && (
          <ContactRow icon={icons.phone} label="Teléfono" value={phone} />
        )}
        {location && (
          <ContactRow
            icon={icons.location}
            label="Ubicación"
            value={location}
            isLast
          />
        )}
      </View>
    </View>
  );
}

interface ContactRowProps {
  icon: LucideIcon;
  label: string;
  value: string;
  isLast?: boolean;
}

function ContactRow({ icon: Icon, label, value, isLast }: ContactRowProps) {
  return (
    <View style={[styles.row, !isLast && styles.rowBorder]}>
      <View style={styles.iconBox}>
        <Icon size={20} color={colors.brand.primary} />
      </View>
      <View style={styles.rowContent}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowValue}>{value}</Text>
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
    ...shadows.sm,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: spacing[2],
    backgroundColor: colors.semantic.info.bg,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing[3],
  },
  rowContent: {
    flex: 1,
  },
  rowLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.light.text.secondary,
    marginBottom: 2,
  },
  rowValue: {
    fontSize: typography.fontSize.md,
    fontWeight: "500",
    color: colors.light.text.primary,
  },
});
