/**
 * FilterChips Component
 * Chips de filtro para la pantalla de propuestas
 *
 * Actualizado para usar tipos compatibles con el hook useProposalsList
 */

import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing, typography, shadows } from "@/styles/theme";
import type { Sport } from "@/types/entities/sport.entity";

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
  sports: Sport[];
  onStatusChange: (status: ProposalStatusFilter) => void;
  onSportChange: (sport: SportFilter) => void;
}

export function FilterChips({
  selectedStatus,
  selectedSport,
  sports,
  onStatusChange,
  onSportChange,
}: FilterChipsProps) {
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
});
