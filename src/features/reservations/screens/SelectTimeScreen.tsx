/**
 * SelectTimeScreen
 * Paso 3: Selección de horario disponible
 */

import React, { useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { ArrowLeft, Clock, MapPin, Calendar } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { Button } from "@/components/ui/Button";
import {
  useCreateReservationStore,
  type TimeSlot,
} from "@/features/reservations/store/createReservationStore";
import { useCourtAvailability } from "@/features/courts/hooks/useCourts";

// ============================================================================
// Helpers
// ============================================================================

function formatDate(dateStr: string): string {
  const date = new Date(dateStr + "T12:00:00");
  return date.toLocaleDateString("es-CR", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

// ============================================================================
// Sub-Components
// ============================================================================

interface TimeSlotButtonProps {
  slot: TimeSlot;
  isSelected: boolean;
  onSelect: (slot: TimeSlot) => void;
}

function TimeSlotButton({ slot, isSelected, onSelect }: TimeSlotButtonProps) {
  return (
    <Pressable
      style={[styles.timeSlot, isSelected && styles.timeSlotSelected]}
      onPress={() => onSelect(slot)}
    >
      <Clock
        size={16}
        color={
          isSelected ? colors.light.text.onPrimary : colors.light.text.secondary
        }
      />
      <Text
        style={[styles.timeSlotText, isSelected && styles.timeSlotTextSelected]}
      >
        {slot.start} - {slot.end}
      </Text>
    </Pressable>
  );
}

// ============================================================================
// Main Screen
// ============================================================================

export function SelectTimeScreen() {
  const router = useRouter();

  // Store
  const selectedCourt = useCreateReservationStore((s) => s.selectedCourt);
  const selectedSport = useCreateReservationStore((s) => s.selectedSport);
  const selectedDate = useCreateReservationStore((s) => s.selectedDate);
  const selectedTimeSlot = useCreateReservationStore((s) => s.selectedTimeSlot);
  const setSelectedTimeSlot = useCreateReservationStore(
    (s) => s.setSelectedTimeSlot,
  );
  const nextStep = useCreateReservationStore((s) => s.nextStep);
  const prevStep = useCreateReservationStore((s) => s.prevStep);

  // Query availability
  const { data: availableSlots = [], isLoading } = useCourtAvailability(
    selectedCourt?.id ?? null,
    selectedDate,
  );

  // Convert to TimeSlot format
  const timeSlots: TimeSlot[] = availableSlots.map((slot) => ({
    start: slot.start,
    end: slot.end,
  }));

  // Group by morning, afternoon, evening
  const morningSlots = timeSlots.filter((s) => parseInt(s.start) < 12);
  const afternoonSlots = timeSlots.filter(
    (s) => parseInt(s.start) >= 12 && parseInt(s.start) < 18,
  );
  const eveningSlots = timeSlots.filter((s) => parseInt(s.start) >= 18);

  // Handlers
  const handleTimeSelect = useCallback(
    (slot: TimeSlot) => {
      setSelectedTimeSlot(slot);
    },
    [setSelectedTimeSlot],
  );

  const handleContinue = useCallback(() => {
    if (selectedTimeSlot) {
      nextStep();
      router.push("/reservations/opponent");
    }
  }, [selectedTimeSlot, nextStep, router]);

  const handleBack = useCallback(() => {
    prevStep();
    router.back();
  }, [prevStep, router]);

  // Render time slot group
  const renderTimeGroup = (title: string, slots: TimeSlot[]) => {
    if (slots.length === 0) return null;

    return (
      <View style={styles.timeGroup}>
        <Text style={styles.timeGroupTitle}>{title}</Text>
        <View style={styles.timeSlotsGrid}>
          {slots.map((slot) => (
            <TimeSlotButton
              key={`${slot.start}-${slot.end}`}
              slot={slot}
              isSelected={
                selectedTimeSlot?.start === slot.start &&
                selectedTimeSlot?.end === slot.end
              }
              onSelect={handleTimeSelect}
            />
          ))}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={handleBack} style={styles.backButton}>
          <ArrowLeft size={24} color={colors.light.text.primary} />
        </Pressable>
        <Text style={styles.headerTitle}>Seleccionar Horario</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Progress indicator */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: "60%" }]} />
        </View>
        <Text style={styles.progressText}>Paso 3 de 5</Text>
      </View>

      {/* Summary card */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <MapPin size={16} color={colors.brand.primary} />
          <Text style={styles.summaryText}>
            {selectedCourt?.name || "Cancha"} •{" "}
            {selectedSport?.name || "Deporte"}
          </Text>
        </View>
        <View style={styles.summaryRow}>
          <Calendar size={16} color={colors.brand.primary} />
          <Text style={styles.summaryText}>
            {selectedDate ? formatDate(selectedDate) : "Fecha"}
          </Text>
        </View>
      </View>

      {/* Content */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.brand.primary} />
          <Text style={styles.loadingText}>Cargando disponibilidad...</Text>
        </View>
      ) : timeSlots.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Clock size={48} color={colors.light.text.tertiary} />
          <Text style={styles.emptyTitle}>Sin disponibilidad</Text>
          <Text style={styles.emptySubtitle}>
            No hay horarios disponibles para esta fecha. Intenta seleccionar
            otro día.
          </Text>
          <View style={{ marginTop: spacing[4] }}>
            <Button variant="outline" onPress={handleBack}>
              Cambiar fecha
            </Button>
          </View>
        </View>
      ) : (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.sectionTitle}>Horarios disponibles</Text>

          {renderTimeGroup("🌅 Mañana", morningSlots)}
          {renderTimeGroup("☀️ Tarde", afternoonSlots)}
          {renderTimeGroup("🌙 Noche", eveningSlots)}
        </ScrollView>
      )}

      {/* Bottom CTA */}
      {selectedTimeSlot && (
        <View style={styles.bottomCTA}>
          <View style={styles.selectedInfo}>
            <Clock size={20} color={colors.brand.primary} />
            <Text style={styles.selectedText}>
              {selectedTimeSlot.start} - {selectedTimeSlot.end}
            </Text>
          </View>
          <Button onPress={handleContinue}>Continuar</Button>
        </View>
      )}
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

  // Summary card
  summaryCard: {
    marginHorizontal: spacing[4],
    padding: spacing[3],
    backgroundColor: colors.brand.primaryLight + "20",
    borderRadius: spacing[2],
    gap: spacing[2],
    marginBottom: spacing[4],
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  summaryText: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
  },

  // Content
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing[4],
    paddingBottom: spacing[32],
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold as any,
    color: colors.light.text.primary,
    marginBottom: spacing[4],
  },

  // Time groups
  timeGroup: {
    marginBottom: spacing[6],
  },
  timeGroupTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium as any,
    color: colors.light.text.secondary,
    marginBottom: spacing[3],
  },
  timeSlotsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing[2],
  },

  // Time slot button
  timeSlot: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    backgroundColor: colors.light.background.secondary,
    borderRadius: spacing[2],
    borderWidth: 1,
    borderColor: colors.light.border.medium,
    gap: spacing[2],
    minWidth: 130,
  },
  timeSlotSelected: {
    backgroundColor: colors.brand.primary,
    borderColor: colors.brand.primary,
  },
  timeSlotText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium as any,
    color: colors.light.text.secondary,
  },
  timeSlotTextSelected: {
    color: colors.light.text.onPrimary,
  },

  // Empty state
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing[8],
  },
  emptyTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold as any,
    color: colors.light.text.primary,
    marginTop: spacing[4],
    marginBottom: spacing[2],
  },
  emptySubtitle: {
    fontSize: typography.fontSize.base,
    color: colors.light.text.tertiary,
    textAlign: "center",
  },

  // Loading
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    marginTop: spacing[4],
    fontSize: typography.fontSize.base,
    color: colors.light.text.secondary,
  },

  // Selected info
  selectedInfo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[2],
    marginBottom: spacing[3],
  },
  selectedText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium as any,
    color: colors.brand.primary,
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

export default SelectTimeScreen;
