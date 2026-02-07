/**
 * Calendar Filters Component
 * Filtros para el calendario (cancha, estado, etc.)
 */

import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Filter } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import type { Court } from "@/types/entities/booking";

interface CalendarFiltersProps {
  courts: Court[];
  selectedCourt: number | null;
  onCourtChange: (courtId: number | null) => void;
}

export function CalendarFilters({
  courts,
  selectedCourt,
  onCourtChange,
}: CalendarFiltersProps) {
  const [showFilters, setShowFilters] = useState(false);

  return (
    <Card style={styles.container}>
      <View style={styles.header}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing[2] }}>
          <Filter size={16} color={colors.light.text.primary} />
          <Text style={styles.title}>Filtros</Text>
        </View>
        <TouchableOpacity onPress={() => setShowFilters(!showFilters)}>
          <Text style={styles.toggleText}>
            {showFilters ? "Ocultar" : "Mostrar"}
          </Text>
        </TouchableOpacity>
      </View>

      {showFilters && (
        <View style={styles.content}>
          <Text style={styles.label}>Cancha</Text>
          <View style={styles.pickerContainer}>
            <TouchableOpacity
              style={[
                styles.option,
                selectedCourt === null && styles.selectedOption,
              ]}
              onPress={() => onCourtChange(null)}
            >
              <Text
                style={[
                  styles.optionText,
                  selectedCourt === null && styles.selectedOptionText,
                ]}
              >
                Todas las canchas
              </Text>
            </TouchableOpacity>

            {courts.map((court) => (
              <TouchableOpacity
                key={court.id}
                style={[
                  styles.option,
                  selectedCourt === court.id && styles.selectedOption,
                ]}
                onPress={() => onCourtChange(court.id)}
              >
                <Text
                  style={[
                    styles.optionText,
                    selectedCourt === court.id && styles.selectedOptionText,
                  ]}
                >
                  {court.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Button variant="outline" onPress={() => onCourtChange(null)}>
            Limpiar filtros
          </Button>
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing[4],
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing[3],
  },
  title: {
    ...typography.variants.h6,
    color: colors.light.text.primary,
  },
  toggleText: {
    ...typography.variants.labelSmall,
    color: colors.brand.primary,
    fontWeight: "600",
  },
  content: {
    gap: spacing[3],
  },
  label: {
    ...typography.variants.label,
    color: colors.light.text.primary,
    marginBottom: spacing[2],
  },
  pickerContainer: {
    gap: spacing[2],
  },
  option: {
    padding: spacing[3],
    borderWidth: 1,
    borderColor: colors.light.border.medium,
    borderRadius: 12,
    backgroundColor: colors.light.background.primary,
  },
  selectedOption: {
    borderColor: colors.brand.primary,
    backgroundColor: colors.brand.primaryLight,
    borderWidth: 2,
  },
  optionText: {
    ...typography.variants.body,
    color: colors.light.text.primary,
  },
  selectedOptionText: {
    color: colors.brand.primaryDark,
    fontWeight: "600",
  },
});
