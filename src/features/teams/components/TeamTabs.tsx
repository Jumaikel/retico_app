/**
 * TeamTabs Component
 * Tabs segmentados para TeamDetail
 */

import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { colors, spacing, typography, shadows } from "@/styles/theme";

type Tab = "members" | "stats" | "history" | "reservations";

interface TeamTabsProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

export function TeamTabs({ activeTab, onTabChange }: TeamTabsProps) {
  const tabs: { id: Tab; label: string }[] = [
    { id: "members", label: "Miembros" },
    { id: "stats", label: "Estadísticas" },
    { id: "history", label: "Historial" },
    { id: "reservations", label: "Reservas" },
  ];

  return (
    <View style={styles.container}>
      {tabs.map((tab) => (
        <Pressable
          key={tab.id}
          onPress={() => onTabChange(tab.id)}
          style={[styles.tab, activeTab === tab.id && styles.tabActive]}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === tab.id && styles.tabTextActive,
            ]}
          >
            {tab.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: spacing[2],
    backgroundColor: colors.light.background.primary,
    borderRadius: spacing.radius.lg,
    padding: spacing[1],
    ...shadows.sm,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing[2] + 2,
    borderRadius: spacing.radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  tabActive: {
    backgroundColor: colors.brand.primary,
    ...shadows.sm,
  },
  tabText: {
    fontSize: typography.fontSize.sm,
    fontWeight: "500",
    color: colors.light.text.secondary,
  },
  tabTextActive: {
    color: colors.light.text.onPrimary,
    fontWeight: "600",
  },
});
