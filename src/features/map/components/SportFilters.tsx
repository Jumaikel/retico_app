/**
 * SportFilters Component
 * Componente para filtrar canchas por deporte y favoritos
 * Scroll horizontal estilo apps modernas
 */

import React from "react";
import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { X, Heart, SlidersHorizontal } from "lucide-react-native";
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
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Filter icon indicator */}
        <View style={styles.filterIconContainer}>
          <SlidersHorizontal
            size={16}
            color={
              hasActiveFilters
                ? colors.brand.primary
                : colors.light.text.tertiary
            }
          />
        </View>

        {/* "Todos" chip */}
        <Pressable
          onPress={() => onSelectSport(null)}
          style={[
            styles.chip,
            !selectedSport && !showOnlyFavorites && styles.chipSelected,
          ]}
        >
          <Text
            style={[
              styles.chipText,
              !selectedSport && !showOnlyFavorites && styles.chipTextSelected,
            ]}
          >
            Todos
          </Text>
        </Pressable>

        {/* Favorites chip */}
        {onToggleFavorites && (
          <Pressable
            onPress={onToggleFavorites}
            style={[
              styles.chip,
              styles.favoritesChip,
              showOnlyFavorites && styles.favoritesChipActive,
            ]}
          >
            <Heart
              size={13}
              color={
                showOnlyFavorites
                  ? colors.light.text.onPrimary
                  : colors.semantic.error.main
              }
              fill={
                showOnlyFavorites ? colors.light.text.onPrimary : "transparent"
              }
            />
            <Text
              style={[
                styles.chipText,
                showOnlyFavorites && styles.chipTextSelected,
              ]}
            >
              Favoritos
            </Text>
          </Pressable>
        )}

        {/* Sport chips */}
        {sports.map((sport) => (
          <Pressable
            key={sport.id}
            onPress={() => onSelectSport(sport.selected ? null : sport.name)}
            style={[styles.chip, sport.selected && styles.chipSelected]}
          >
            <Text
              style={[
                styles.chipText,
                sport.selected && styles.chipTextSelected,
              ]}
            >
              {sport.name}
            </Text>
          </Pressable>
        ))}

        {/* Clear chip */}
        {hasActiveFilters && (
          <Pressable onPress={onClearFilters} style={styles.clearChip}>
            <X size={14} color={colors.brand.primary} />
          </Pressable>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.light.background.primary,
    paddingVertical: spacing[2],
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
  },
  scrollContent: {
    paddingLeft: spacing[4],
    paddingRight: spacing[2],
    gap: spacing[2],
    alignItems: "center",
    flexDirection: "row",
  },
  filterIconContainer: {
    paddingRight: spacing[1],
    justifyContent: "center",
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    flexShrink: 0,
    gap: spacing[1],
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1.5],
    borderRadius: spacing.radius.full,
    backgroundColor: colors.light.background.tertiary,
    borderWidth: 1,
    borderColor: colors.light.border.light,
  },
  favoritesChip: {
    borderColor: colors.semantic.error.light + "60",
    backgroundColor: colors.semantic.error.bg,
  },
  favoritesChipActive: {
    backgroundColor: colors.semantic.error.main,
    borderColor: colors.semantic.error.main,
  },
  chipSelected: {
    backgroundColor: colors.brand.primary,
    borderColor: colors.brand.primary,
  },
  chipText: {
    fontSize: typography.fontSize.sm,
    fontWeight: "500",
    color: colors.light.text.secondary,
  },
  chipTextSelected: {
    color: colors.light.text.onPrimary,
    fontWeight: "600",
  },
  clearChip: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.brand.primaryLight + "30",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
});
