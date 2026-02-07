/**
 * FilterChips Component
 * Componente genérico y reutilizable para filtros con chips horizontales
 * Scroll horizontal estilo apps modernas — chips accesibles por deslizamiento
 */

import React from "react";
import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { X, Heart, SlidersHorizontal } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";

export interface FilterOption {
  id: string;
  name: string;
}

interface FilterChipsProps {
  options: FilterOption[];
  selectedOption: string | number | null;
  showFavoritesFilter?: boolean;
  favoritesActive?: boolean;
  onSelectOption: (optionId: string | null) => void;
  onToggleFavorites?: () => void;
  onClearFilters: () => void;
}

export function FilterChips({
  options,
  selectedOption,
  showFavoritesFilter = false,
  favoritesActive = false,
  onSelectOption,
  onToggleFavorites,
  onClearFilters,
}: FilterChipsProps) {
  if (options.length === 0 && !showFavoritesFilter) return null;

  const hasActiveFilters = selectedOption || favoritesActive;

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
          onPress={() => onSelectOption(null)}
          style={[
            styles.chip,
            !selectedOption && !favoritesActive && styles.chipSelected,
          ]}
        >
          <Text
            style={[
              styles.chipText,
              !selectedOption && !favoritesActive && styles.chipTextSelected,
            ]}
          >
            Todos
          </Text>
        </Pressable>

        {/* Favorites chip */}
        {showFavoritesFilter && onToggleFavorites && (
          <Pressable
            onPress={onToggleFavorites}
            style={[
              styles.chip,
              styles.favoritesChip,
              favoritesActive && styles.favoritesChipActive,
            ]}
          >
            <Heart
              size={13}
              color={
                favoritesActive
                  ? colors.light.text.onPrimary
                  : colors.semantic.error.main
              }
              fill={
                favoritesActive ? colors.light.text.onPrimary : "transparent"
              }
            />
            <Text
              style={[
                styles.chipText,
                favoritesActive && styles.chipTextSelected,
              ]}
            >
              Favoritos
            </Text>
          </Pressable>
        )}

        {/* Option chips */}
        {options.map((option) => {
          const isSelected = String(selectedOption) === String(option.id);
          return (
            <Pressable
              key={option.id}
              onPress={() => onSelectOption(isSelected ? null : option.id)}
              style={[styles.chip, isSelected && styles.chipSelected]}
            >
              <Text
                style={[
                  styles.chipText,
                  isSelected && styles.chipTextSelected,
                ]}
              >
                {option.name}
              </Text>
            </Pressable>
          );
        })}

        {/* Clear active filter chip */}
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
