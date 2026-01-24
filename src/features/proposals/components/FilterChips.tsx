/**
 * FilterChips Component
 * Chips de filtro para la pantalla de propuestas
 *
 * Actualizado para usar tipos compatibles con el hook useProposalsList
 * PR2: Añadido filtro de distancia con geolocalización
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
import type { DistanceFilterValue } from "../utils/geo";
import { DISTANCE_FILTER_OPTIONS } from "../utils/geo";

// Tipos de filtros
export type ProposalStatusFilter = "all" | "open" | "my_proposals" | "applied";
export type SportFilter = "all" | number;

interface StatusChipOption {
  value: ProposalStatusFilter;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}

const statusOptions: StatusChipOption[] = [
  { value: "all", label: "Todos", icon: "grid-outline" },
  { value: "open", label: "Abiertos", icon: "lock-open-outline" },
  { value: "my_proposals", label: "Mis propuestas", icon: "person-outline" },
  { value: "applied", label: "Postulados", icon: "hand-left-outline" },
];

interface FilterChipsProps {
  selectedStatus: ProposalStatusFilter;
  selectedSport: SportFilter;
  selectedDistance?: DistanceFilterValue;
  sports: Sport[];
  onStatusChange: (status: ProposalStatusFilter) => void;
  onSportChange: (sport: SportFilter) => void;
  onDistanceChange?: (distance: DistanceFilterValue) => void;
  onLocationRequest?: () => void;
  locationAvailable?: boolean;
  locationLoading?: boolean;
  showDistanceFilter?: boolean;
}

export function FilterChips({
  selectedStatus,
  selectedSport,
  selectedDistance = null,
  sports,
  onStatusChange,
  onSportChange,
  onDistanceChange,
  onLocationRequest,
  locationAvailable = false,
  locationLoading = false,
  showDistanceFilter = true,
}: FilterChipsProps) {
  const handleDistancePress = (distance: DistanceFilterValue) => {
    if (!locationAvailable && distance !== null) {
      // Request location first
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
        contentContainerStyle={styles.scrollContent}
      >
        {statusOptions.map((option) => {
          const isSelected = selectedStatus === option.value;
          return (
            <TouchableOpacity
              key={option.value}
              style={[styles.chip, isSelected && styles.chipSelected]}
              onPress={() => onStatusChange(option.value)}
              activeOpacity={0.7}
            >
              <Ionicons
                name={option.icon}
                size={16}
                color={isSelected ? "***REMOVED***ffffff" : colors.light.text.secondary}
              />
              <Text
                style={[styles.chipText, isSelected && styles.chipTextSelected]}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Sport Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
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
            Todos
          </Text>
        </TouchableOpacity>

        {sports.map((sport) => {
          const isSelected = selectedSport === sport.id;
          return (
            <TouchableOpacity
              key={sport.id}
              style={[styles.chipSmall, isSelected && styles.chipSmallSelected]}
              onPress={() => onSportChange(sport.id)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.chipSmallText,
                  isSelected && styles.chipSmallTextSelected,
                ]}
              >
                {sport.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Distance Filter Chips */}
      {showDistanceFilter && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Location toggle */}
          <TouchableOpacity
            style={[
              styles.chipLocation,
              selectedDistance !== null && styles.chipLocationActive,
            ]}
            onPress={() =>
              handleDistancePress(selectedDistance !== null ? null : 10)
            }
            activeOpacity={0.7}
            disabled={locationLoading}
          >
            {locationLoading ? (
              <ActivityIndicator size="small" color={colors.brand.primary} />
            ) : (
              <Ionicons
                name={locationAvailable ? "location" : "location-outline"}
                size={16}
                color={
                  selectedDistance !== null
                    ? "***REMOVED***ffffff"
                    : colors.light.text.secondary
                }
              />
            )}
            <Text
              style={[
                styles.chipText,
                selectedDistance !== null && styles.chipTextSelected,
              ]}
            >
              Cerca de mí
            </Text>
          </TouchableOpacity>

          {/* Distance options */}
          {selectedDistance !== null &&
            DISTANCE_FILTER_OPTIONS.map((option) => {
              const isSelected = selectedDistance === option.value;
              return (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.chipSmall,
                    isSelected && styles.chipDistanceSelected,
                  ]}
                  onPress={() => handleDistancePress(option.value)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.chipSmallText,
                      isSelected && styles.chipDistanceTextSelected,
                    ]}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing[2],
    paddingVertical: spacing[2],
  },
  scrollContent: {
    paddingHorizontal: spacing.screen.horizontal,
    gap: spacing[2],
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1.5],
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    backgroundColor: colors.light.background.primary,
    borderRadius: spacing.radius.full,
    borderWidth: 1,
    borderColor: colors.light.border.medium,
    ...shadows.xs,
  },
  chipSelected: {
    backgroundColor: colors.brand.primary,
    borderColor: colors.brand.primary,
  },
  chipText: {
    ...typography.variants.labelSmall,
    color: colors.light.text.secondary,
    fontWeight: "500",
  },
  chipTextSelected: {
    color: "***REMOVED***ffffff",
    fontWeight: "600",
  },
  chipSmall: {
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1.5],
    backgroundColor: colors.light.background.tertiary,
    borderRadius: spacing.radius.full,
  },
  chipSmallSelected: {
    backgroundColor: colors.brand.primaryLight,
  },
  chipSmallText: {
    ...typography.variants.labelSmall,
    color: colors.light.text.secondary,
  },
  chipSmallTextSelected: {
    color: colors.brand.dark,
    fontWeight: "600",
  },
  // Distance filter specific styles
  chipLocation: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1.5],
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    backgroundColor: colors.light.background.primary,
    borderRadius: spacing.radius.full,
    borderWidth: 1,
    borderColor: colors.brand.primary,
  },
  chipLocationActive: {
    backgroundColor: colors.brand.primary,
  },
  chipDistanceSelected: {
    backgroundColor: colors.brand.primary,
  },
  chipDistanceTextSelected: {
    color: "***REMOVED***ffffff",
    fontWeight: "600",
  },
});
