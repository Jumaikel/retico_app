/**
 * ChallengeFilters Component
 * Chips de filtro para el feed de retos
 *
 * Filtros disponibles:
 * - Estado: Todos, Abiertos, Mis retos, Postulados
 * - Deporte
 * - Distancia (requiere ubicación)
 * - Canchas favoritas (si existe)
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
import type { Sport } from "@/types/entities/sport.entity";
import type { ChallengeStatusFilter, SportFilterValue } from "../shared/types";
import {
  DISTANCE_FILTER_OPTIONS,
  type DistanceFilterValue,
} from "../utils/geo";

interface StatusChipOption {
  value: ChallengeStatusFilter;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}

const statusOptions: StatusChipOption[] = [
  { value: "all", label: "Todos", icon: "grid-outline" },
  { value: "open", label: "Abiertos", icon: "lock-open-outline" },
  { value: "my_challenges", label: "Mis retos", icon: "person-outline" },
  { value: "applied", label: "Postulados", icon: "hand-left-outline" },
];

interface ChallengeFiltersProps {
  selectedStatus: ChallengeStatusFilter;
  selectedSport: SportFilterValue;
  selectedDistance?: DistanceFilterValue;
  favoritesOnly?: boolean;
  sports: Sport[];
  onStatusChange: (status: ChallengeStatusFilter) => void;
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
  selectedStatus,
  selectedSport,
  selectedDistance = null,
  favoritesOnly = false,
  sports,
  onStatusChange,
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
      {/* Status Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        {statusOptions.map((option) => (
          <TouchableOpacity
            key={option.value}
            style={[
              styles.chip,
              selectedStatus === option.value && styles.chipSelected,
            ]}
            onPress={() => onStatusChange(option.value)}
            activeOpacity={0.7}
          >
            <Ionicons
              name={option.icon}
              size={16}
              color={
                selectedStatus === option.value
                  ? colors.light.surface.primary
                  : colors.light.text.secondary
              }
            />
            <Text
              style={[
                styles.chipText,
                selectedStatus === option.value && styles.chipTextSelected,
              ]}
            >
              {option.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Sport Filter */}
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
          <Text
            style={[
              styles.chipSmallText,
              selectedSport === "all" && styles.chipSmallTextSelected,
            ]}
          >
            Todos los deportes
          </Text>
        </TouchableOpacity>

        {sports.map((sport) => (
          <TouchableOpacity
            key={sport.id}
            style={[
              styles.chipSmall,
              selectedSport === sport.id && styles.chipSmallSelected,
            ]}
            onPress={() => onSportChange(sport.id)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.chipSmallText,
                selectedSport === sport.id && styles.chipSmallTextSelected,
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
  chip: {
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
  chipSelected: {
    backgroundColor: colors.brand.primary,
    borderColor: colors.brand.primary,
  },
  chipText: {
    ...typography.variants.bodySmall,
    color: colors.light.text.secondary,
    fontWeight: "500",
  },
  chipTextSelected: {
    color: colors.light.surface.primary,
  },
  chipSmall: {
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
