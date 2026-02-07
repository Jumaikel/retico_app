/**
 * ChallengeFilters Component
 * Chips de filtro para el feed de retos
 *
 * Filtros disponibles:
 * - Deporte (con iconos)
 * - Distancia (requiere ubicación)
 * - Canchas favoritas (si existe)
 *
 * NOTA: Los filtros de estado (Todos, Abiertos, Mis retos, Postulados)
 * se manejan ahora con SegmentedTabs en RetosScreen
 */

import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing, typography, shadows } from "@/styles/theme";
import type { SportFilterValue } from "../shared/types";
import {
  DISTANCE_FILTER_OPTIONS,
  type DistanceFilterValue,
} from "../utils/geo";

// Mapeo de nombres de deporte a iconos de Ionicons
const SPORT_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  "Fútbol": "football-outline",
  "Futbol": "football-outline",
  "Fútbol 5": "football-outline",
  "Fútbol 7": "football-outline",
  "Fútbol 11": "football-outline",
  "Tennis": "tennisball-outline",
  "Tenis": "tennisball-outline",
  "Basketball": "basketball-outline",
  "Baloncesto": "basketball-outline",
  "Básquetbol": "basketball-outline",
  "Volleyball": "tennisball-outline",
  "Voleibol": "tennisball-outline",
  "Golf": "golf-outline",
  "Baseball": "baseball-outline",
  "Béisbol": "baseball-outline",
  "Pádel": "tennisball-outline",
  "Padel": "tennisball-outline",
  "Pickleball": "tennisball-outline",
  "Squash": "tennisball-outline",
  "Natación": "water-outline",
  "Swimming": "water-outline",
  "default": "fitness-outline",
};

/**
 * Obtiene el icono para un deporte dado
 */
function getSportIcon(sportName: string): keyof typeof Ionicons.glyphMap {
  // Buscar coincidencia exacta primero
  if (SPORT_ICONS[sportName]) {
    return SPORT_ICONS[sportName];
  }
  // Buscar coincidencia parcial (case insensitive)
  const lowerName = sportName.toLowerCase();
  for (const [key, icon] of Object.entries(SPORT_ICONS)) {
    if (lowerName.includes(key.toLowerCase()) || key.toLowerCase().includes(lowerName)) {
      return icon;
    }
  }
  return SPORT_ICONS.default;
}

interface ChallengeFiltersProps {
  selectedSport: SportFilterValue;
  selectedDistance?: DistanceFilterValue;
  favoritesOnly?: boolean;
  sports: Array<{ id: string | number; name: string }>;
  onSportChange: (sport: SportFilterValue) => void;
  onDistanceChange?: (distance: DistanceFilterValue) => void;
  onFavoritesChange?: (enabled: boolean) => void;
  onLocationRequest?: () => void;
  locationAvailable?: boolean;
  locationLoading?: boolean;
  showDistanceFilter?: boolean;
  showFavoritesFilter?: boolean;
}

export function ChallengeFilters({
  selectedSport,
  selectedDistance = null,
  favoritesOnly = false,
  sports,
  onSportChange,
  onDistanceChange,
  onFavoritesChange,
  onLocationRequest,
  locationAvailable = false,
  locationLoading = false,
  showDistanceFilter = true,
  showFavoritesFilter = true,
}: ChallengeFiltersProps) {
  const handleDistancePress = (distance: DistanceFilterValue) => {
    if (!locationAvailable && distance !== null) {
      onLocationRequest?.();
      return;
    }
    onDistanceChange?.(distance);
  };

  return (
    <View style={styles.container}>
      {/* Sport Filter - Con iconos */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        <TouchableOpacity
          style={[
            styles.chipSmall,
            selectedSport === "all" && styles.chipSmallSelected,
          ]}
          onPress={() => onSportChange("all")}
          activeOpacity={0.7}
        >
          <Ionicons
            name="apps-outline"
            size={14}
            color={
              selectedSport === "all"
                ? colors.brand.primary
                : colors.light.text.secondary
            }
            style={styles.sportIcon}
          />
          <Text
            style={[
              styles.chipSmallText,
              selectedSport === "all" && styles.chipSmallTextSelected,
            ]}
          >
            Todos
          </Text>
        </TouchableOpacity>

        {sports.map((sport) => (
          <TouchableOpacity
            key={sport.id}
            style={[
              styles.chipSmall,
              selectedSport === String(sport.id) && styles.chipSmallSelected,
            ]}
            onPress={() => onSportChange(String(sport.id))}
            activeOpacity={0.7}
          >
            <Ionicons
              name={getSportIcon(sport.name)}
              size={14}
              color={
                selectedSport === String(sport.id)
                  ? colors.brand.primary
                  : colors.light.text.secondary
              }
              style={styles.sportIcon}
            />
            <Text
              style={[
                styles.chipSmallText,
                selectedSport === String(sport.id) && styles.chipSmallTextSelected,
              ]}
            >
              {sport.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Distance & Favorites Row */}
      <View style={styles.extraFiltersRow}>
        {/* Distance Filter */}
        {showDistanceFilter && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.distanceChips}
          >
            <View style={styles.filterLabel}>
              <Ionicons
                name="navigate-outline"
                size={14}
                color={colors.light.text.secondary}
              />
              <Text style={styles.filterLabelText}>Cercanía:</Text>
            </View>

            {/* No distance filter */}
            <TouchableOpacity
              style={[
                styles.distanceChip,
                selectedDistance === null && styles.distanceChipSelected,
              ]}
              onPress={() => handleDistancePress(null)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.distanceChipText,
                  selectedDistance === null && styles.distanceChipTextSelected,
                ]}
              >
                Todas
              </Text>
            </TouchableOpacity>

            {/* Distance options */}
            {DISTANCE_FILTER_OPTIONS.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.distanceChip,
                  selectedDistance === option.value &&
                    styles.distanceChipSelected,
                  !locationAvailable && styles.distanceChipDisabled,
                ]}
                onPress={() => handleDistancePress(option.value)}
                activeOpacity={0.7}
                disabled={locationLoading}
              >
                {locationLoading && selectedDistance === option.value ? (
                  <ActivityIndicator
                    size="small"
                    color={colors.brand.primary}
                  />
                ) : (
                  <Text
                    style={[
                      styles.distanceChipText,
                      selectedDistance === option.value &&
                        styles.distanceChipTextSelected,
                      !locationAvailable && styles.distanceChipTextDisabled,
                    ]}
                  >
                    {option.label}
                  </Text>
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {/* Favorites Filter */}
        {showFavoritesFilter && (
          <TouchableOpacity
            style={[
              styles.favoritesChip,
              favoritesOnly && styles.favoritesChipSelected,
            ]}
            onPress={() => onFavoritesChange?.(!favoritesOnly)}
            activeOpacity={0.7}
          >
            <Ionicons
              name={favoritesOnly ? "heart" : "heart-outline"}
              size={14}
              color={
                favoritesOnly
                  ? colors.light.surface.primary
                  : colors.semantic.error.main
              }
            />
            <Text
              style={[
                styles.favoritesChipText,
                favoritesOnly && styles.favoritesChipTextSelected,
              ]}
            >
              Favoritas
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.light.surface.primary,
    paddingVertical: spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
    ...shadows.sm,
  },
  chipRow: {
    paddingHorizontal: spacing[4],
    gap: spacing[2],
    marginBottom: spacing[2],
  },
  chipSmall: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    borderRadius: 16,
    backgroundColor: colors.light.background.tertiary,
    borderWidth: 1,
    borderColor: "transparent",
  },
  chipSmallSelected: {
    backgroundColor: colors.brand.primaryLight,
    borderColor: colors.brand.primary,
  },
  sportIcon: {
    marginRight: spacing[1],
  },
  chipSmallText: {
    ...typography.variants.labelSmall,
    color: colors.light.text.secondary,
    fontWeight: "500",
  },
  chipSmallTextSelected: {
    color: colors.brand.primary,
    fontWeight: "600",
  },
  extraFiltersRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing[4],
    marginTop: spacing[1],
    gap: spacing[3],
  },
  filterLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
  },
  filterLabelText: {
    ...typography.variants.labelSmall,
    color: colors.light.text.secondary,
  },
  distanceChips: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    flex: 1,
  },
  distanceChip: {
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1],
    borderRadius: 12,
    backgroundColor: colors.light.background.tertiary,
  },
  distanceChipSelected: {
    backgroundColor: colors.brand.primary,
  },
  distanceChipDisabled: {
    opacity: 0.5,
  },
  distanceChipText: {
    ...typography.variants.labelSmall,
    color: colors.light.text.secondary,
    fontWeight: "500",
  },
  distanceChipTextSelected: {
    color: colors.light.surface.primary,
  },
  distanceChipTextDisabled: {
    color: colors.light.text.tertiary,
  },
  favoritesChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    borderRadius: 16,
    backgroundColor: colors.light.background.tertiary,
    borderWidth: 1,
    borderColor: colors.semantic.error.light,
  },
  favoritesChipSelected: {
    backgroundColor: colors.semantic.error.main,
    borderColor: colors.semantic.error.main,
  },
  favoritesChipText: {
    ...typography.variants.labelSmall,
    color: colors.semantic.error.main,
    fontWeight: "500",
  },
  favoritesChipTextSelected: {
    color: colors.light.surface.primary,
  },
});
