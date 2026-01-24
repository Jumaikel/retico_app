/**
 * Date Navigation Component
 * Navegación entre fechas del calendario
 */

import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Card } from "@/components/ui/Card";
import { colors, spacing, typography } from "@/styles/theme";
import type { CalendarViewMode } from "@/types/entities/booking";

interface DateNavigationProps {
  selectedDate: Date;
  viewMode: CalendarViewMode;
  onNavigate: (direction: "prev" | "next") => void;
  weekDates?: Date[];
}

const DAYS_FULL = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];
const MONTHS = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

export function DateNavigation({
  selectedDate,
  viewMode,
  onNavigate,
  weekDates,
}: DateNavigationProps) {
  const getDateLabel = () => {
    if (viewMode === "day") {
      return `${DAYS_FULL[selectedDate.getDay()]}, ${selectedDate.getDate()} de ${MONTHS[selectedDate.getMonth()]}`;
    } else if (viewMode === "week" && weekDates) {
      return `${weekDates[0].getDate()} - ${weekDates[6].getDate()} de ${MONTHS[selectedDate.getMonth()]} ${selectedDate.getFullYear()}`;
    } else {
      return `${MONTHS[selectedDate.getMonth()]} ${selectedDate.getFullYear()}`;
    }
  };

  const getSubtitle = () => {
    if (viewMode === "day") {
      return selectedDate.getFullYear().toString();
    } else if (viewMode === "week") {
      return "Semana";
    } else {
      const daysInMonth = new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth() + 1,
        0,
      ).getDate();
      return `${daysInMonth} días`;
    }
  };

  return (
    <Card style={styles.container}>
      <View style={styles.content}>
        <TouchableOpacity
          style={styles.button}
          onPress={() => onNavigate("prev")}
        >
          <Text style={styles.arrow}>‹</Text>
        </TouchableOpacity>

        <View style={styles.dateInfo}>
          <Text style={styles.dateLabel}>{getDateLabel()}</Text>
          <Text style={styles.subtitle}>{getSubtitle()}</Text>
        </View>

        <TouchableOpacity
          style={styles.button}
          onPress={() => onNavigate("next")}
        >
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing[3],
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  button: {
    padding: spacing[2],
    borderRadius: 8,
  },
  arrow: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.light.text.primary,
  },
  dateInfo: {
    flex: 1,
    alignItems: "center",
  },
  dateLabel: {
    ...typography.variants.h6,
    color: colors.light.text.primary,
  },
  subtitle: {
    ...typography.variants.caption,
    color: colors.light.text.secondary,
  },
});
