/**
 * SportFilters Component
 * Componente para filtrar canchas por deporte
 */

import React from "react";
import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { X } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";

interface SportFiltersProps {
  sports: Array<{ id: string; name: string; selected: boolean }>;
  selectedSport: string | null;
  onSelectSport: (sportName: string | null) => void;
  onClearFilters: () => void;
}

export function SportFilters({
  sports,
  selectedSport,
  onSelectSport,
  onClearFilters,
}: SportFiltersProps) {
  if (sports.length === 0) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>Filtrar por deporte</Text>
        {selectedSport && (
          <Pressable onPress={onClearFilters} style={styles.clearButton}>
            <X size={16} color={colors.brand.primary} />
            <Text style={styles.clearText}>Limpiar</Text>
          </Pressable>
        )}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {sports.map((sport) => (
          <Pressable
            key={sport.id}
            onPress={() => onSelectSport(sport.selected ? null : sport.name)}
            style={[
              styles.filterChip,
              sport.selected && styles.filterChipSelected,
            ]}
          >
            <Text
              style={[
                styles.filterChipText,
                sport.selected && styles.filterChipTextSelected,
              ]}
            >
              {sport.name}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.light.background.primary,
    paddingVertical: spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing[4],
    marginBottom: spacing[2],
  },
  headerText: {
    ...typography.variants.body,
    fontWeight: "600",
    color: colors.light.text.primary,
  },
  clearButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
  },
  clearText: {
    fontSize: typography.fontSize.sm,
    color: colors.brand.primary,
    fontWeight: "600",
  },
  scrollContent: {
    paddingHorizontal: spacing[4],
    gap: spacing[2],
  },
  filterChip: {
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: 20,
    backgroundColor: colors.light.background.secondary,
    borderWidth: 1,
    borderColor: colors.light.border.light,
  },
  filterChipSelected: {
    backgroundColor: colors.brand.primary,
    borderColor: colors.brand.primary,
  },
  filterChipText: {
    fontSize: typography.fontSize.sm,
    fontWeight: "600",
    color: colors.light.text.primary,
  },
  filterChipTextSelected: {
    color: colors.light.background.primary,
  },
});
