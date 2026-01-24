/**
 * Calendar View Mode Toggle Component
 * Selector para cambiar entre vistas de día, semana y mes
 */

import React from "react";
import { View, TouchableOpacity, Text, StyleSheet } from "react-native";
import { colors, spacing, typography, shadows } from "@/styles/theme";
import type { CalendarViewMode } from "@/types/entities/booking";

interface ViewModeToggleProps {
  viewMode: CalendarViewMode;
  onViewModeChange: (mode: CalendarViewMode) => void;
}

export function ViewModeToggle({
  viewMode,
  onViewModeChange,
}: ViewModeToggleProps) {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.button, viewMode === "day" && styles.activeButton]}
        onPress={() => onViewModeChange("day")}
      >
        <Text
          style={[
            styles.buttonText,
            viewMode === "day" && styles.activeButtonText,
          ]}
        >
          Día
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, viewMode === "week" && styles.activeButton]}
        onPress={() => onViewModeChange("week")}
      >
        <Text
          style={[
            styles.buttonText,
            viewMode === "week" && styles.activeButtonText,
          ]}
        >
          Semana
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, viewMode === "month" && styles.activeButton]}
        onPress={() => onViewModeChange("month")}
      >
        <Text
          style={[
            styles.buttonText,
            viewMode === "month" && styles.activeButtonText,
          ]}
        >
          Mes
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: colors.light.background.primary,
    borderRadius: 12,
    padding: spacing[1],
    gap: spacing[1],
    ...shadows.sm,
  },
  button: {
    flex: 1,
    paddingVertical: spacing[2.5],
    borderRadius: 8,
    alignItems: "center",
  },
  activeButton: {
    backgroundColor: colors.brand.primary,
    ...shadows.sm,
  },
  buttonText: {
    ...typography.variants.label,
    color: colors.light.text.secondary,
  },
  activeButtonText: {
    color: colors.light.text.onPrimary,
  },
});
