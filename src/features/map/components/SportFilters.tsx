/**
 * SportFilters Component
 * Componente para filtrar canchas por deporte y favoritos
 */

import React from "react";
import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { X, Heart } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";

interface SportFiltersProps {
  sports: Array<{ id: string; name: string; selected: boolean }>;
  selectedSport: string | null;
  showOnlyFavorites?: boolean;
  onSelectSport: (sportName: string | null) => void;
  onToggleFavorites?: () => void;
  onClearFilters: () => void;
}

export function SportFilters({
  sports,
  selectedSport,
  showOnlyFavorites = false,
  onSelectSport,
  onToggleFavorites,
  onClearFilters,
}: SportFiltersProps) {
  if (sports.length === 0) return null;

  const hasActiveFilters = selectedSport || showOnlyFavorites;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>Filtros</Text>
        {hasActiveFilters && (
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
        {/* Botón de Favoritos */}
        {onToggleFavorites && (
          <Pressable
            onPress={onToggleFavorites}
            style={[
              styles.filterChip,
              styles.favoritesChip,
              showOnlyFavorites && styles.filterChipSelected,
            ]}
          >
            <Heart
              size={16}
              color={
                showOnlyFavorites
                  ? colors.light.background.primary
                  : colors.semantic.error.main
              }
              fill={showOnlyFavorites ? colors.light.background.primary : "none"}
            />
            <Text
              style={[
                styles.filterChipText,
                showOnlyFavorites && styles.filterChipTextSelected,
              ]}
            >
              Favoritos
            </Text>
          </Pressable>
        )}

        {/* Deportes */}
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
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: 20,
    backgroundColor: colors.light.background.secondary,
    borderWidth: 1,
    borderColor: colors.light.border.light,
  },
  favoritesChip: {
    borderColor: colors.semantic.error.light,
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
