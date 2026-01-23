/**
 * ReservationFiltersModal
 * Modal para filtrar reservas por estado y rango de fechas
 */

import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  ScrollView,
  Alert,
} from "react-native";
import { X, Calendar, Filter as FilterIcon, Users } from "lucide-react-native";
import { colors, spacing, typography, shadows } from "@/styles/theme";
import { Button } from "@/components/ui/Button";
import { DatePickerField } from "@/components/ui/DatePickerField";
import {
  useReservationFiltersStore,
  type UIReservationStatus,
  type NeedsOpponentFilter,
} from "../store/reservationFiltersStore";
import { validateDateRange } from "../utils/reservationValidators";
import { formatDateISO } from "../utils/reservationDateHelpers";

// ============================================================================
// Types
// ============================================================================

const STATUS_OPTIONS: {
  value: UIReservationStatus;
  label: string;
  color: string;
}[] = [
  { value: "pending", label: "Pendiente", color: colors.semantic.warning.main },
  {
    value: "confirmed",
    label: "Confirmada",
    color: colors.semantic.success.main,
  },
  {
    value: "completed",
    label: "Completada",
    color: colors.light.text.tertiary,
  },
  { value: "cancelled", label: "Cancelada", color: colors.semantic.error.main },
];

const NEEDS_OPPONENT_OPTIONS: {
  value: NeedsOpponentFilter;
  label: string;
}[] = [
  { value: "ANY", label: "Indiferente" },
  { value: "YES", label: "Sí" },
  { value: "NO", label: "No" },
];

// ============================================================================
// Sub-Components
// ============================================================================

interface StatusChipProps {
  label: string;
  color: string;
  isSelected: boolean;
  onPress: () => void;
}

function StatusChip({ label, color, isSelected, onPress }: StatusChipProps) {
  return (
    <Pressable
      style={[
        styles.statusChip,
        isSelected && { backgroundColor: color + "20", borderColor: color },
      ]}
      onPress={onPress}
    >
      <View
        style={[
          styles.statusDot,
          { backgroundColor: color },
          !isSelected && { opacity: 0.3 },
        ]}
      />
      <Text
        style={[
          styles.statusChipText,
          isSelected && { color, fontWeight: "600" },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

// ============================================================================
// Main Component
// ============================================================================

export function ReservationFiltersModal() {
  const isOpen = useReservationFiltersStore((s) => s.isFiltersModalOpen);
  const selectedStatuses = useReservationFiltersStore(
    (s) => s.selectedStatuses,
  );
  const needsOpponent = useReservationFiltersStore((s) => s.needsOpponent);
  const dateFrom = useReservationFiltersStore((s) => s.dateFrom);
  const dateTo = useReservationFiltersStore((s) => s.dateTo);
  const toggleStatus = useReservationFiltersStore((s) => s.toggleStatus);
  const setNeedsOpponent = useReservationFiltersStore(
    (s) => s.setNeedsOpponent,
  );
  const setDateRange = useReservationFiltersStore((s) => s.setDateRange);
  const resetFilters = useReservationFiltersStore((s) => s.resetFilters);
  const closeModal = useReservationFiltersStore((s) => s.closeFiltersModal);

  // Local state for temporary date values before applying
  const [tempDateFrom, setTempDateFrom] = useState<string | null>(dateFrom);
  const [tempDateTo, setTempDateTo] = useState<string | null>(dateTo);

  const handleApply = () => {
    // Validate date range
    const validation = validateDateRange(tempDateFrom, tempDateTo);
    if (!validation.valid) {
      Alert.alert("Error", validation.error || "Rango de fechas inválido");
      return;
    }

    // Apply filters
    setDateRange(tempDateFrom, tempDateTo);
    closeModal();
  };

  const handleClear = () => {
    resetFilters();
    setTempDateFrom(null);
    setTempDateTo(null);
  };

  const handleCancel = () => {
    // Restore original values
    setTempDateFrom(dateFrom);
    setTempDateTo(dateTo);
    closeModal();
  };

  return (
    <Modal
      visible={isOpen}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={closeModal}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <FilterIcon size={24} color={colors.brand.primary} />
            <Text style={styles.headerTitle}>Filtrar Reservas</Text>
          </View>
          <Pressable onPress={closeModal} style={styles.closeButton}>
            <X size={24} color={colors.light.text.secondary} />
          </Pressable>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Status Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Estado</Text>
            <Text style={styles.sectionDescription}>
              Filtra por el estado de tu reserva
            </Text>
            <View style={styles.statusGrid}>
              {STATUS_OPTIONS.map((option) => (
                <StatusChip
                  key={option.value}
                  label={option.label}
                  color={option.color}
                  isSelected={selectedStatuses.includes(option.value)}
                  onPress={() => toggleStatus(option.value)}
                />
              ))}
            </View>
          </View>

          {/* Needs Opponent Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>¿Necesita rival?</Text>
            <Text style={styles.sectionDescription}>
              Filtra por reservas que buscan jugadores
            </Text>
            <View style={styles.needsOpponentRow}>
              {NEEDS_OPPONENT_OPTIONS.map((option) => (
                <Pressable
                  key={option.value}
                  style={[
                    styles.needsOpponentChip,
                    needsOpponent === option.value &&
                      styles.needsOpponentChipActive,
                  ]}
                  onPress={() => setNeedsOpponent(option.value)}
                >
                  {needsOpponent === option.value && (
                    <Users
                      size={16}
                      color={colors.brand.primary}
                      style={{ marginRight: spacing[2] }}
                    />
                  )}
                  <Text
                    style={[
                      styles.needsOpponentText,
                      needsOpponent === option.value &&
                        styles.needsOpponentTextActive,
                    ]}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Date Range Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Rango de fechas</Text>
            <Text style={styles.sectionDescription}>
              Filtra por un periodo específico (opcional)
            </Text>

            <View style={styles.dateRangeContainer}>
              <View style={styles.dateInputWrapper}>
                <Text style={styles.dateLabel}>Desde</Text>
                <DatePickerField
                  value={tempDateFrom || undefined}
                  onChange={(date) => setTempDateFrom(date)}
                  placeholder="Seleccionar"
                  minimumDate={undefined} // Allow past dates for "Desde"
                />
                {tempDateFrom && (
                  <Pressable
                    onPress={() => setTempDateFrom(null)}
                    style={styles.clearDateButton}
                  >
                    <Text style={styles.clearDateText}>Limpiar</Text>
                  </Pressable>
                )}
              </View>

              <View style={styles.dateInputWrapper}>
                <Text style={styles.dateLabel}>Hasta</Text>
                <DatePickerField
                  value={tempDateTo || undefined}
                  onChange={(date) => setTempDateTo(date)}
                  placeholder="Seleccionar"
                  minimumDate={undefined} // Allow past dates for "Hasta"
                />
                {tempDateTo && (
                  <Pressable
                    onPress={() => setTempDateTo(null)}
                    style={styles.clearDateButton}
                  >
                    <Text style={styles.clearDateText}>Limpiar</Text>
                  </Pressable>
                )}
              </View>
            </View>

            {tempDateFrom && tempDateTo && (
              <View style={styles.dateRangeInfo}>
                <Calendar size={14} color={colors.brand.primary} />
                <Text style={styles.dateRangeInfoText}>
                  {formatDateISO(tempDateFrom)} - {formatDateISO(tempDateTo)}
                </Text>
              </View>
            )}
          </View>

          {/* Info */}
          <View style={styles.infoBox}>
            <Calendar size={18} color={colors.brand.primary} />
            <Text style={styles.infoText}>
              Las reservas se filtran automáticamente por &quot;Próximas&quot; o
              &quot;Historial&quot; según la pestaña seleccionada.
            </Text>
          </View>
        </ScrollView>

        {/* Footer */}
        <View style={styles.footer}>
          <Pressable onPress={handleClear} style={styles.clearButton}>
            <Text style={styles.clearButtonText}>Limpiar filtros</Text>
          </Pressable>
          <View style={styles.footerButtons}>
            <View style={styles.actionButton}>
              <Button variant="outline" onPress={handleCancel}>
                Cancelar
              </Button>
            </View>
            <View style={styles.actionButton}>
              <Button onPress={handleApply}>Aplicar</Button>
            </View>
          </View>
        </View>
      </View>
    </Modal>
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
    paddingVertical: spacing[4],
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
    backgroundColor: colors.light.background.primary,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
  },
  headerTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.semibold as any,
    color: colors.light.text.primary,
  },
  closeButton: {
    padding: spacing[2],
  },

  // Content
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing[4],
    paddingBottom: spacing[8],
  },

  // Section
  section: {
    marginBottom: spacing[6],
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold as any,
    color: colors.light.text.primary,
    marginBottom: spacing[2],
  },
  sectionDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
    marginBottom: spacing[4],
  },

  // Status grid
  statusGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing[3],
  },
  statusChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2.5],
    borderRadius: spacing[3],
    backgroundColor: colors.light.background.secondary,
    borderWidth: 1.5,
    borderColor: colors.light.border.medium,
    gap: spacing[2],
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusChipText: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
  },

  // Needs opponent
  needsOpponentRow: {
    flexDirection: "row",
    gap: spacing[3],
  },
  needsOpponentChip: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[3],
    borderRadius: spacing[3],
    backgroundColor: colors.light.background.secondary,
    borderWidth: 1.5,
    borderColor: colors.light.border.medium,
  },
  needsOpponentChipActive: {
    backgroundColor: colors.brand.primaryLight + "20",
    borderColor: colors.brand.primary,
  },
  needsOpponentText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium as any,
    color: colors.light.text.secondary,
  },
  needsOpponentTextActive: {
    color: colors.brand.primary,
    fontWeight: typography.fontWeight.semibold as any,
  },

  // Date range
  dateRangeContainer: {
    gap: spacing[4],
  },
  dateInputWrapper: {
    gap: spacing[2],
  },
  dateLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium as any,
    color: colors.light.text.primary,
  },
  clearDateButton: {
    alignSelf: "flex-start",
    paddingVertical: spacing[1],
  },
  clearDateText: {
    fontSize: typography.fontSize.sm,
    color: colors.brand.primary,
    textDecorationLine: "underline",
  },
  dateRangeInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    marginTop: spacing[3],
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    backgroundColor: colors.brand.primaryLight + "20",
    borderRadius: spacing[2],
  },
  dateRangeInfoText: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
    fontWeight: typography.fontWeight.medium as any,
  },

  // Info box
  infoBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: spacing[4],
    backgroundColor: colors.brand.primaryLight + "20",
    borderRadius: spacing[3],
    gap: spacing[3],
    marginTop: spacing[2],
  },
  infoText: {
    flex: 1,
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
    lineHeight: 20,
  },

  // Footer
  footer: {
    padding: spacing[4],
    paddingBottom: spacing[8],
    borderTopWidth: 1,
    borderTopColor: colors.light.border.light,
    backgroundColor: colors.light.background.primary,
    gap: spacing[3],
    ...shadows.lg,
  },
  clearButton: {
    alignItems: "center",
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
    borderRadius: spacing[3],
    borderWidth: 1.5,
    borderColor: colors.semantic.error.main,
    backgroundColor: "transparent",
  },
  clearButtonText: {
    fontSize: typography.fontSize.sm,
    color: colors.semantic.error.main,
    fontWeight: typography.fontWeight.semibold as any,
  },
  footerButtons: {
    flexDirection: "row",
    gap: spacing[3],
  },
  actionButton: {
    flex: 1,
  },
});

export default ReservationFiltersModal;
