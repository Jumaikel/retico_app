/**
 * ProposalSection Component
 * Sección genérica para el detalle de propuesta
 */

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Card } from "@/components/ui/Card";
import { colors, spacing, typography } from "@/styles/theme";

interface ProposalSectionProps {
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  children: React.ReactNode;
}

export function ProposalSection({
  title,
  icon,
  children,
}: ProposalSectionProps) {
  return (
    <Card style={styles.container}>
      <View style={styles.header}>
        <Ionicons name={icon} size={20} color={colors.brand.primary} />
        <Text style={styles.title}>{title}</Text>
      </View>
      <View style={styles.content}>{children}</View>
    </Card>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.card.padding,
    marginHorizontal: spacing.screen.horizontal,
    marginBottom: spacing[3],
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    marginBottom: spacing[3],
  },
  title: {
    ...typography.variants.body,
    color: colors.light.text.primary,
    fontWeight: "600",
  },
  content: {},
});
