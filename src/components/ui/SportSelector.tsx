/**
 * SportSelector Component
 * Selector de deportes con chips interactivos
 */

import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { colors, spacing, typography } from "@/styles/theme";

interface Sport {
  id: number;
  name: string;
}

interface SportSelectorProps {
  sports: Sport[];
  selectedSportId?: number;
  onSelect: (sportId: number) => void;
  label?: string;
  required?: boolean;
}

export function SportSelector({
  sports,
  selectedSportId,
  onSelect,
  label = "Deporte",
  required = false,
}: SportSelectorProps) {
  return (
    <View style={styles.container}>
      {label && (
        <Text style={styles.label}>
          {label}
          {required && <Text style={styles.required}> *</Text>}
        </Text>
      )}
      <View style={styles.chipsContainer}>
        {sports.map((sport) => {
          const isSelected = selectedSportId === sport.id;
          return (
            <Pressable
              key={sport.id}
              onPress={() => onSelect(sport.id)}
              style={({ pressed }) => [
                styles.chip,
                isSelected && styles.chipSelected,
                pressed && styles.chipPressed,
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  isSelected && styles.chipTextSelected,
                ]}
              >
                {sport.name}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing[4],
  },
  label: {
    ...typography.variants.label,
    color: colors.light.text.primary,
    marginBottom: spacing[3],
    fontWeight: "600",
  },
  required: {
    color: colors.semantic.error.main,
  },
  chipsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing[2],
  },
  chip: {
    paddingHorizontal: spacing[5],
    paddingVertical: spacing[2.5],
    borderRadius: spacing.radius.md,
    borderWidth: 1,
    backgroundColor: colors.light.surface.primary,
    borderColor: colors.light.border.medium,
  },
  chipSelected: {
    backgroundColor: colors.brand.primary,
    borderColor: colors.brand.primary,
  },
  chipPressed: {
    opacity: 0.7,
  },
  chipText: {
    ...typography.variants.label,
    color: colors.light.text.primary,
    fontWeight: "600",
  },
  chipTextSelected: {
    color: "***REMOVED***ffffff",
  },
});
