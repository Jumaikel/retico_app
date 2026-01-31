/**
 * FilterChips Component
 * Componente genérico y reutilizable para filtros con chips horizontales
 * Usado en MapExplorerScreen y RetosScreen
 */

import React from "react";
import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { X, Heart } from "lucide-react-native";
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
  // Mostrar componente si hay opciones O si está habilitado el filtro de favoritos
  if (options.length === 0 && !showFavoritesFilter) return null;

  const hasActiveFilters = selectedOption || favoritesActive;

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
        {showFavoritesFilter && onToggleFavorites && (
          <Pressable
            onPress={onToggleFavorites}
            style={[
              styles.filterChip,
              styles.favoritesChip,
              favoritesActive && styles.filterChipSelected,
            ]}
          >
            <Heart
              size={16}
              color={
                favoritesActive
                  ? colors.light.background.primary
                  : colors.semantic.error.main
              }
              fill={favoritesActive ? colors.light.background.primary : "none"}
            />
            <Text
              style={[
                styles.filterChipText,
                favoritesActive && styles.filterChipTextSelected,
              ]}
            >
              Favoritos
            </Text>
          </Pressable>
        )}

        {/* Opciones de filtro */}
        {options.map((option) => {
          const isSelected = String(selectedOption) === String(option.id);
          return (
            <Pressable
              key={option.id}
              onPress={() => onSelectOption(isSelected ? null : option.id)}
              style={[
                styles.filterChip,
                isSelected && styles.filterChipSelected,
              ]}
            >
              <Text
                style={[
                  styles.filterChipText,
                  isSelected && styles.filterChipTextSelected,
                ]}
              >
                {option.name}
              </Text>
            </Pressable>
          );
        })}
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
