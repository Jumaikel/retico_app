/**
 * SelectDateScreen
 * Paso 2: Selección de fecha para reserva
 */

import React, { useCallback, useState } from "react";
import { View, Text, StyleSheet, Pressable, Platform } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ArrowLeft,
  Calendar,
  MapPin,
  ChevronLeft,
  ChevronRight,
} from "lucide-react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { colors, spacing, typography } from "@/styles/theme";
import { Button } from "@/components/ui/Button";
import { useCreateReservationStore } from "@/features/reservations/store/createReservationStore";

// ============================================================================
// Helpers
// ============================================================================

function formatDateHeader(date: Date): string {
  return date.toLocaleDateString("es-CR", {
    month: "long",
    year: "numeric",
  });
}

function formatSelectedDate(dateStr: string): string {
  const date = new Date(dateStr + "T12:00:00");
  return date.toLocaleDateString("es-CR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function getDateString(date: Date): string {
  return date.toISOString().split("T")[0];
}

// ============================================================================
// Main Screen
// ============================================================================

export function SelectDateScreen() {
  const router = useRouter();

  // Store
  const selectedCourt = useCreateReservationStore((s) => s.selectedCourt);
  const selectedSport = useCreateReservationStore((s) => s.selectedSport);
  const selectedDate = useCreateReservationStore((s) => s.selectedDate);
  const setSelectedDate = useCreateReservationStore((s) => s.setSelectedDate);
  const nextStep = useCreateReservationStore((s) => s.nextStep);
  const prevStep = useCreateReservationStore((s) => s.prevStep);

  // Local state for calendar
  const today = React.useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const [displayDate, setDisplayDate] = useState(
    selectedDate ? new Date(selectedDate + "T12:00:00") : today,
  );

  // Min date is today, max is 30 days from now
  const minDate = today;
  const maxDate = React.useMemo(() => {
    const d = new Date(today);
    d.setDate(d.getDate() + 30);
    return d;
  }, [today]);

  // Handlers
  const handleDateChange = useCallback(
    (_event: any, date?: Date) => {
      if (date) {
        setSelectedDate(getDateString(date));
        setDisplayDate(date);
      }
    },
    [setSelectedDate],
  );

  const handlePrevMonth = useCallback(() => {
    const newDate = new Date(displayDate);
    newDate.setMonth(newDate.getMonth() - 1);
    if (newDate >= minDate) {
      setDisplayDate(newDate);
    }
  }, [displayDate, minDate]);

  const handleNextMonth = useCallback(() => {
    const newDate = new Date(displayDate);
    newDate.setMonth(newDate.getMonth() + 1);
    if (newDate <= maxDate) {
      setDisplayDate(newDate);
    }
  }, [displayDate, maxDate]);

  const handleContinue = useCallback(() => {
    if (selectedDate) {
      nextStep();
      router.push("/reservations/select-time");
    }
  }, [selectedDate, nextStep, router]);

  const handleBack = useCallback(() => {
    prevStep();
    router.back();
  }, [prevStep, router]);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={handleBack} style={styles.backButton}>
          <ArrowLeft size={24} color={colors.light.text.primary} />
        </Pressable>
        <Text style={styles.headerTitle}>Seleccionar Fecha</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Progress indicator */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: "40%" }]} />
        </View>
        <Text style={styles.progressText}>Paso 2 de 5</Text>
      </View>

      {/* Court info summary */}
      {selectedCourt && (
        <View style={styles.courtSummary}>
          <MapPin size={16} color={colors.brand.primary} />
          <View style={styles.courtSummaryInfo}>
            <Text style={styles.courtSummaryName}>{selectedCourt.name}</Text>
            <Text style={styles.courtSummarySport}>
              {selectedSport?.name || "Deporte"}
            </Text>
          </View>
        </View>
      )}

      {/* Calendar Header */}
      <View style={styles.calendarHeader}>
        <Pressable onPress={handlePrevMonth} style={styles.monthNav}>
          <ChevronLeft size={24} color={colors.light.text.secondary} />
        </Pressable>
        <Text style={styles.monthTitle}>{formatDateHeader(displayDate)}</Text>
        <Pressable onPress={handleNextMonth} style={styles.monthNav}>
          <ChevronRight size={24} color={colors.light.text.secondary} />
        </Pressable>
      </View>

      {/* Date Picker */}
      <View style={styles.pickerContainer}>
        <DateTimePicker
          value={selectedDate ? new Date(selectedDate + "T12:00:00") : today}
          mode="date"
          display={Platform.OS === "ios" ? "inline" : "calendar"}
          onChange={handleDateChange}
          minimumDate={minDate}
          maximumDate={maxDate}
          locale="es-CR"
          style={styles.datePicker}
        />
      </View>

      {/* Selected date display */}
      {selectedDate && (
        <View style={styles.selectedDateContainer}>
          <Calendar size={20} color={colors.brand.primary} />
          <Text style={styles.selectedDateText}>
            {formatSelectedDate(selectedDate)}
          </Text>
        </View>
      )}

      {/* Bottom CTA */}
      <View style={styles.bottomCTA}>
        <Button onPress={handleContinue} disabled={!selectedDate}>
          Continuar
        </Button>
      </View>
    </SafeAreaView>
  );
}

// ============================================================================
// Styles
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 20,
  },
  headerTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold as any,
    color: colors.light.text.primary,
  },

  // Progress
  progressContainer: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
  },
  progressBar: {
    height: 4,
    backgroundColor: colors.light.border.light,
    borderRadius: 2,
    marginBottom: spacing[2],
  },
  progressFill: {
    height: "100%",
    backgroundColor: colors.brand.primary,
    borderRadius: 2,
  },
  progressText: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.tertiary,
    textAlign: "center",
  },

  // Court summary
  courtSummary: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: spacing[4],
    padding: spacing[3],
    backgroundColor: colors.brand.primaryLight + "20",
    borderRadius: spacing[2],
    gap: spacing[3],
    marginBottom: spacing[4],
  },
  courtSummaryInfo: {
    flex: 1,
  },
  courtSummaryName: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium as any,
    color: colors.light.text.primary,
  },
  courtSummarySport: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
  },

  // Calendar header
  calendarHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing[4],
    marginBottom: spacing[2],
  },
  monthNav: {
    padding: spacing[2],
  },
  monthTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold as any,
    color: colors.light.text.primary,
    textTransform: "capitalize",
  },

  // Date picker
  pickerContainer: {
    alignItems: "center",
    paddingHorizontal: spacing[4],
  },
  datePicker: {
    width: "100%",
    height: 350,
  },

  // Selected date
  selectedDateContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: spacing[4],
    gap: spacing[2],
  },
  selectedDateText: {
    fontSize: typography.fontSize.base,
    color: colors.brand.primary,
    fontWeight: typography.fontWeight.medium as any,
    textTransform: "capitalize",
  },

  // Bottom CTA
  bottomCTA: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: spacing[4],
    paddingBottom: spacing[8],
    backgroundColor: colors.light.background.primary,
    borderTopWidth: 1,
    borderTopColor: colors.light.border.light,
  },
});

export default SelectDateScreen;
