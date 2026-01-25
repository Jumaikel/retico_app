/**
 * Date Navigation Component
 * Navegación entre fechas del calendario con selector de fecha
 */

import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Calendar } from "lucide-react-native";
import { Card } from "@/components/ui/Card";
import { colors, spacing, typography } from "@/styles/theme";
import type { CalendarViewMode } from "@/types/entities/booking";

interface DateNavigationProps {
  selectedDate: Date;
  viewMode: CalendarViewMode;
  onNavigate: (direction: "prev" | "next") => void;
  onDateSelect?: (date: Date) => void;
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
  onDateSelect,
  weekDates,
}: DateNavigationProps) {
  const [showDatePicker, setShowDatePicker] = useState(false);

  const handleDateChange = (_: any, selectedDateValue?: Date) => {
    setShowDatePicker(Platform.OS === "ios");
    if (selectedDateValue && onDateSelect) {
      onDateSelect(selectedDateValue);
    }
  };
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

        <TouchableOpacity
          style={styles.dateInfoButton}
          onPress={() => setShowDatePicker(true)}
        >
          <View style={styles.dateInfo}>
            <Text style={styles.dateLabel}>{getDateLabel()}</Text>
            <Text style={styles.subtitle}>{getSubtitle()}</Text>
          </View>
          <Calendar size={20} color={colors.brand.primary} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={() => onNavigate("next")}
        >
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
      </View>

      {showDatePicker && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={handleDateChange}
        />
      )}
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
  dateInfoButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[3],
    gap: spacing[2],
  },
  dateInfo: {
    flex: 1,
    alignItems: "center",
  },
  dateLabel: {
    ...typography.variants.label,
    color: colors.light.text.primary,
    textAlign: "center",
  },
  subtitle: {
    ...typography.variants.caption,
    color: colors.light.text.secondary,
    textAlign: "center",
  },
});
