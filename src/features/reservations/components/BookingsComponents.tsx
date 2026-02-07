/**
 * Bookings Components
 * Componentes para la gestión de reservas del administrador
 */

import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Filter,
  Calendar,
  Clock,
  User,
  CheckCircle,
  XCircle,
  Search,
} from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { DatePickerField } from "@/components/ui/DatePickerField";
import { EmptyState } from "@/components/ui/EmptyState";
import { Booking } from "../types";
import { statusConfig } from "../constants/bookings";
import { ReservationStatus } from "@/types/enums/ReservationStatus";

// AdminBookingsHeader Component
interface AdminBookingsHeaderProps {
  title: string;
  onToggleFilters: () => void;
}

export function AdminBookingsHeader({
  title,
  onToggleFilters,
}: AdminBookingsHeaderProps) {
  return (
    <SafeAreaView edges={["top"]} style={styles.headerSafeArea}>
      <View style={styles.headerContainer}>
        <Text style={styles.headerTitle}>{title}</Text>
        <Pressable
          onPress={onToggleFilters}
          style={({ pressed }) => [
            styles.headerButton,
            pressed && styles.headerButtonPressed,
          ]}
        >
          <Filter size={20} color={colors.light.text.primary} />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

// StatCard Component
interface StatCardProps {
  label: string;
  value: number;
  color: "warning" | "success" | "info";
}

const statColorStyles = {
  warning: colors.semantic.warning.main,
  success: colors.semantic.success.main,
  info: colors.semantic.info.main,
};

export function StatCard({ label, value, color }: StatCardProps) {
  return (
    <Card style={styles.statCard}>
      <Text style={[styles.statValue, { color: statColorStyles[color] }]}>
        {value}
      </Text>
      <Text style={styles.statLabel}>{label}</Text>
    </Card>
  );
}

// BookingsStatsRow Component
interface BookingsStatsRowProps {
  pendingCount: number;
  acceptedCount: number;
  completedCount: number;
}

export function BookingsStatsRow({
  pendingCount,
  acceptedCount,
  completedCount,
}: BookingsStatsRowProps) {
  return (
    <View style={styles.statsRow}>
      <StatCard label="Pendientes" value={pendingCount} color="warning" />
      <StatCard label="Aceptadas" value={acceptedCount} color="success" />
      <StatCard label="Completadas" value={completedCount} color="info" />
    </View>
  );
}

// FilterSelect Component
interface FilterSelectProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  items: { label: string; value: string }[];
}

export function FilterSelect({
  label,
  value,
  onChange,
  items,
}: FilterSelectProps) {
  return (
    <View>
      <Text style={styles.filterLabel}>{label}</Text>
      <View style={styles.filterOptions}>
        {items.map((item) => (
          <Pressable
            key={item.value}
            onPress={() => onChange(item.value)}
            style={[
              styles.filterOption,
              value === item.value
                ? styles.filterOptionActive
                : styles.filterOptionInactive,
            ]}
          >
            <Text
              style={[
                styles.filterOptionText,
                value === item.value
                  ? styles.filterOptionTextActive
                  : styles.filterOptionTextInactive,
              ]}
            >
              {item.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

// BookingsFiltersPanel Component
interface BookingsFiltersPanelProps {
  filterStatus: string;
  setFilterStatus: (value: string) => void;
  filterSport: string;
  setFilterSport: (value: string) => void;
  filterDate: string;
  setFilterDate: (value: string) => void;
  setSpecificDateFilter: (date: string) => void;
  filterCourtId: string;
  setFilterCourtId: (value: string) => void;
  filterNeedsRival: string;
  setFilterNeedsRival: (value: string) => void;
  availableCourts: { id: number; name: string }[];
  availableSports?: { id: number; name: string }[];
  hasActiveFilters: boolean;
  onClear: () => void;
  onFilterSelect?: () => void;
}

export function BookingsFiltersPanel({
  filterStatus,
  setFilterStatus,
  filterSport,
  setFilterSport,
  filterDate,
  setFilterDate,
  setSpecificDateFilter,
  filterCourtId,
  setFilterCourtId,
  filterNeedsRival,
  setFilterNeedsRival,
  availableCourts,
  availableSports = [],
  hasActiveFilters,
  onClear,
  onFilterSelect,
}: BookingsFiltersPanelProps) {
  // Determinar si filterDate es una fecha específica o una opción predefinida
  const isSpecificDate = filterDate.match(/^\d{4}-\d{2}-\d{2}$/);
  const dateValue = isSpecificDate ? filterDate : "";

  const handleFilterChange = (
    setter: (value: string) => void,
    value: string,
  ) => {
    setter(value);
    onFilterSelect?.();
  };

  return (
    <Card style={styles.filtersPanel}>
      <Text style={styles.filtersPanelTitle}>Filtros</Text>

      <View style={styles.filtersPanelContent}>
        <FilterSelect
          label="Estado"
          value={filterStatus}
          onChange={(value) => handleFilterChange(setFilterStatus, value)}
          items={[
            { label: "Todos", value: "all" },
            { label: "Pendiente", value: "PENDIENTE" },
            { label: "Aceptada", value: "ACEPTADA" },
            { label: "Rechazada", value: "RECHAZADA" },
            { label: "Cancelada", value: "CANCELADA" },
            { label: "No Presente", value: "NO_PRESENTE" },
            { label: "Pagada", value: "PAGADA" },
          ]}
        />

        {availableSports.length > 0 && (
          <FilterSelect
            label="Deporte"
            value={filterSport}
            onChange={(value) => handleFilterChange(setFilterSport, value)}
            items={[
              { label: "Todos", value: "all" },
              ...availableSports.map((sport) => ({
                label: sport.name,
                value: sport.name,
              })),
            ]}
          />
        )}

        <FilterSelect
          label="Fecha"
          value={isSpecificDate ? "specific" : filterDate}
          onChange={(value) => {
            if (value === "specific") {
              // Activar modo de fecha específica sin fecha seleccionada aún
              setFilterDate("specific");
            } else {
              handleFilterChange(setFilterDate, value);
            }
          }}
          items={[
            { label: "Todas", value: "all" },
            { label: "Hoy", value: "today" },
            { label: "Esta semana", value: "week" },
            { label: "Este mes", value: "month" },
            { label: "Fecha específica", value: "specific" },
          ]}
        />

        {(filterDate === "specific" || isSpecificDate) && (
          <DatePickerField
            label="Seleccionar fecha"
            value={dateValue}
            onChange={(date) => {
              setSpecificDateFilter(date);
              onFilterSelect?.();
            }}
            placeholder="Seleccione una fecha"
          />
        )}

        {availableCourts.length > 0 && (
          <View>
            <Text style={styles.filterLabel}>Cancha</Text>
            <View style={styles.filterOptions}>
              <Pressable
                onPress={() => handleFilterChange(setFilterCourtId, "all")}
                style={[
                  styles.filterOption,
                  filterCourtId === "all"
                    ? styles.filterOptionActive
                    : styles.filterOptionInactive,
                ]}
              >
                <Text
                  style={[
                    styles.filterOptionText,
                    filterCourtId === "all"
                      ? styles.filterOptionTextActive
                      : styles.filterOptionTextInactive,
                  ]}
                >
                  Todas
                </Text>
              </Pressable>
              {availableCourts.map((court) => (
                <Pressable
                  key={court.id}
                  onPress={() =>
                    handleFilterChange(setFilterCourtId, court.id.toString())
                  }
                  style={[
                    styles.filterOption,
                    filterCourtId === court.id.toString()
                      ? styles.filterOptionActive
                      : styles.filterOptionInactive,
                  ]}
                >
                  <Text
                    style={[
                      styles.filterOptionText,
                      filterCourtId === court.id.toString()
                        ? styles.filterOptionTextActive
                        : styles.filterOptionTextInactive,
                    ]}
                  >
                    {court.name}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        <FilterSelect
          label="Necesita rival"
          value={filterNeedsRival}
          onChange={(value) => handleFilterChange(setFilterNeedsRival, value)}
          items={[
            { label: "Todos", value: "all" },
            { label: "Sí", value: "yes" },
            { label: "No", value: "no" },
          ]}
        />

        {hasActiveFilters && (
          <Pressable onPress={onClear} style={styles.clearFiltersButton}>
            <Text style={styles.clearFiltersText}>Limpiar filtros</Text>
          </Pressable>
        )}
      </View>
    </Card>
  );
}

// DetailRow Component
interface DetailRowProps {
  icon: React.ReactNode;
  text: string;
}

export function DetailRow({ icon, text }: DetailRowProps) {
  return (
    <View style={styles.detailRow}>
      {icon}
      <Text style={styles.detailText}>{text}</Text>
    </View>
  );
}

// BookingCard Component
interface BookingCardProps {
  booking: Booking;
  onPress?: () => void;
  onAccept?: () => void;
  onReject?: () => void;
  onCancel?: () => void;
  userType?: "admin" | "player";
}

// Helper para mapear estados antiguos a nuevos
const mapLegacyStatus = (status: string): ReservationStatus => {
  const legacyMap: Record<string, ReservationStatus> = {
    pending: ReservationStatus.PENDING,
    accepted: ReservationStatus.ACCEPTED,
    rejected: ReservationStatus.REJECTED,
    cancelled: ReservationStatus.CANCELLED,
    completed: ReservationStatus.PAID,
    paid: ReservationStatus.PAID,
  };

  // Si ya es un valor nuevo, retornarlo
  if (Object.values(ReservationStatus).includes(status as ReservationStatus)) {
    return status as ReservationStatus;
  }

  // Si es un valor antiguo, mapearlo
  return legacyMap[status.toLowerCase()] || (status as ReservationStatus);
};

export function BookingCard({
  booking,
  onPress,
  onAccept,
  onReject,
  onCancel,
  userType = "admin",
}: BookingCardProps) {
  const mappedStatus = mapLegacyStatus(booking.status);
  const status = statusConfig[mappedStatus] || {
    label: booking.status || "Desconocido",
    color: colors.light.text.secondary,
  };
  const isPending = mappedStatus === ReservationStatus.PENDING;
  const canCancel =
    userType === "player" &&
    (mappedStatus === ReservationStatus.PENDING ||
      mappedStatus === ReservationStatus.ACCEPTED);

  const dateText = new Date(booking.date).toLocaleDateString("es-CR", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // Determinar variant del badge según el deporte (usando valores por defecto)
  const sportBadgeVariant = "info" as const;

  return (
    <Pressable onPress={onPress}>
      <Card style={styles.bookingCard}>
        {/* Header */}
        <View style={styles.bookingHeader}>
          <View style={styles.bookingHeaderLeft}>
            <Text style={styles.bookingCourtName}>{booking.courtName}</Text>
            <Badge variant={sportBadgeVariant} size="sm">
              {booking.sport}
            </Badge>
          </View>

          <Badge
            variant={
              mappedStatus === ReservationStatus.PENDING
                ? "warning"
                : mappedStatus === ReservationStatus.ACCEPTED
                  ? "success"
                  : mappedStatus === ReservationStatus.REJECTED
                    ? "error"
                    : mappedStatus === ReservationStatus.CANCELLED
                      ? "error"
                      : mappedStatus === ReservationStatus.PAID
                        ? "info"
                        : "info"
            }
            size="sm"
          >
            {status.label}
          </Badge>
        </View>

        {/* Details */}
        <View style={styles.bookingDetails}>
          <DetailRow
            icon={<User size={16} color={colors.light.text.secondary} />}
            text={booking.userName ?? "Usuario"}
          />
          <DetailRow
            icon={<Calendar size={16} color={colors.light.text.secondary} />}
            text={dateText}
          />
          <DetailRow
            icon={<Clock size={16} color={colors.light.text.secondary} />}
            text={booking.time}
          />
        </View>

        {/* Needs Rival */}
        {booking.needsRival && (
          <View style={styles.needsRivalBanner}>
            <Search size={14} color={colors.semantic.warning.dark} />
            <Text style={styles.needsRivalText}>
              El usuario busca rival para este partido
            </Text>
          </View>
        )}

        {/* Footer */}
        <View style={styles.bookingFooter}>
          <View>
            <Text style={styles.priceLabel}>Monto</Text>
            <Text style={styles.priceValue}>
              ₡{booking.price.toLocaleString("es-CR")}
            </Text>
          </View>

          {/* Admin Actions */}
          {userType === "admin" && isPending && (
            <View style={styles.bookingActions}>
              <Pressable
                onPress={(e: any) => {
                  e.stopPropagation();
                  onAccept?.();
                }}
                style={styles.acceptButton}
              >
                <CheckCircle size={16} color="***REMOVED***ffffff" />
                <Text style={styles.acceptButtonText}>Aceptar</Text>
              </Pressable>

              <Pressable
                onPress={(e: any) => {
                  e.stopPropagation();
                  onReject?.();
                }}
                style={styles.rejectButton}
              >
                <XCircle size={16} color={colors.semantic.error.main} />
                <Text style={styles.rejectButtonText}>Rechazar</Text>
              </Pressable>
            </View>
          )}

          {/* Player Actions */}
          {userType === "player" && canCancel && (
            <Pressable
              onPress={(e: any) => {
                e.stopPropagation();
                onCancel?.();
              }}
              style={styles.cancelButton}
            >
              <XCircle size={16} color={colors.semantic.error.main} />
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </Pressable>
          )}
        </View>
      </Card>
    </Pressable>
  );
}

// BookingsList Component
interface BookingsListProps {
  bookings: Booking[];
  onOpenBooking?: (booking: Booking) => void;
  onAccept?: (id: string) => void;
  onReject?: (id: string) => void;
  onCancel?: (id: string) => void;
  userType?: "admin" | "player";
}

export function BookingsList({
  bookings,
  onOpenBooking,
  onAccept,
  onReject,
  onCancel,
  userType = "admin",
}: BookingsListProps) {
  return (
    <View style={styles.bookingsList}>
      {bookings.map((booking) => (
        <BookingCard
          key={booking.id}
          booking={booking}
          onPress={() => onOpenBooking?.(booking)}
          onAccept={() => onAccept?.(booking.id)}
          onReject={() => onReject?.(booking.id)}
          onCancel={() => onCancel?.(booking.id)}
          userType={userType}
        />
      ))}
    </View>
  );
}

// EmptyBookingsState Component
interface EmptyBookingsStateProps {
  hasActiveFilters: boolean;
}

export function EmptyBookingsState({
  hasActiveFilters,
}: EmptyBookingsStateProps) {
  return (
    <EmptyState
      icon={hasActiveFilters ? "search-outline" : "calendar-outline"}
      title="No hay reservas"
      message={
        hasActiveFilters
          ? "No se encontraron reservas con estos filtros"
          : "Aún no hay reservas pendientes"
      }
      compact
    />
  );
}

const styles = StyleSheet.create({
  // Header
  headerSafeArea: {
    backgroundColor: colors.light.surface.primary,
  },
  headerContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    backgroundColor: colors.light.surface.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
  },
  headerTitle: {
    ...typography.variants.h4,
    color: colors.light.text.primary,
  },
  headerButton: {
    width: spacing[10],
    height: spacing[10],
    borderRadius: spacing.radius.md,
    backgroundColor: colors.light.background.secondary,
    justifyContent: "center",
    alignItems: "center",
  },
  headerButtonPressed: {
    opacity: 0.7,
  },

  // Stats
  statsRow: {
    flexDirection: "row",
    gap: spacing[3],
  },
  statCard: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing[3],
  },
  statValue: {
    fontSize: typography.fontSize["2xl"],
    fontWeight: typography.fontWeight.extrabold,
  },
  statLabel: {
    ...typography.variants.caption,
    color: colors.light.text.secondary,
    textAlign: "center",
    marginTop: spacing[1],
  },

  // Filters
  filtersPanel: {
    padding: spacing[4],
  },
  filtersPanelTitle: {
    ...typography.variants.label,
    color: colors.light.text.primary,
    marginBottom: spacing[3],
  },
  filtersPanelContent: {
    gap: spacing[3],
  },
  filterLabel: {
    ...typography.variants.labelSmall,
    color: colors.light.text.secondary,
    marginBottom: spacing[2],
  },
  filterOptions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing[2],
  },
  filterOption: {
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: spacing.radius.md,
    borderWidth: 1,
  },
  filterOptionActive: {
    backgroundColor: colors.brand.primary,
    borderColor: colors.brand.primary,
  },
  filterOptionInactive: {
    backgroundColor: "transparent",
    borderColor: colors.light.border.medium,
  },
  filterOptionText: {
    ...typography.variants.labelSmall,
    fontWeight: typography.fontWeight.medium,
  },
  filterOptionTextActive: {
    color: "***REMOVED***ffffff",
  },
  filterOptionTextInactive: {
    color: colors.light.text.primary,
  },
  clearFiltersButton: {
    marginTop: spacing[2],
    paddingVertical: spacing[3],
    borderRadius: spacing.radius.md,
    alignItems: "center",
  },
  clearFiltersText: {
    ...typography.variants.labelSmall,
    color: colors.light.text.primary,
    fontWeight: typography.fontWeight.semibold,
  },

  // Booking Card
  bookingCard: {
    padding: spacing[4],
  },
  bookingHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: spacing[3],
  },
  bookingHeaderLeft: {
    flex: 1,
    paddingRight: spacing[3],
    gap: spacing[2],
  },
  bookingCourtName: {
    ...typography.variants.label,
    color: colors.light.text.primary,
  },
  bookingDetails: {
    gap: spacing[2],
    marginBottom: spacing[3],
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  detailText: {
    ...typography.variants.bodySmall,
    color: colors.light.text.secondary,
    flex: 1,
  },
  needsRivalBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    marginBottom: spacing[3],
    padding: spacing[3],
    borderRadius: spacing.radius.md,
    borderWidth: 1,
    borderColor: colors.semantic.warning.light,
    backgroundColor: colors.semantic.warning.bg,
  },
  needsRivalText: {
    ...typography.variants.caption,
    fontWeight: typography.fontWeight.semibold,
    color: colors.semantic.warning.dark,
  },
  bookingFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: spacing[3],
    borderTopWidth: 1,
    borderTopColor: colors.light.border.light,
  },
  priceLabel: {
    ...typography.variants.caption,
    color: colors.light.text.secondary,
    marginBottom: spacing[1],
  },
  priceValue: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.extrabold,
    color: colors.brand.primary,
  },
  bookingActions: {
    flexDirection: "row",
    gap: spacing[2],
  },
  acceptButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
    backgroundColor: colors.semantic.success.main,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: spacing.radius.md,
  },
  acceptButtonText: {
    ...typography.variants.labelSmall,
    color: "***REMOVED***ffffff",
    fontWeight: typography.fontWeight.semibold,
  },
  rejectButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: colors.semantic.error.main,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: spacing.radius.md,
  },
  rejectButtonText: {
    ...typography.variants.labelSmall,
    color: colors.semantic.error.main,
    fontWeight: typography.fontWeight.semibold,
  },
  cancelButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: colors.semantic.error.main,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: spacing.radius.md,
  },
  cancelButtonText: {
    ...typography.variants.labelSmall,
    color: colors.semantic.error.main,
    fontWeight: typography.fontWeight.semibold,
  },

  // List
  bookingsList: {
    gap: spacing[3],
  },

  // Empty State
  emptyState: {
    alignItems: "center",
    paddingVertical: spacing[6],
    paddingHorizontal: spacing[4],
  },
  emptyStateTitle: {
    ...typography.variants.h5,
    color: colors.light.text.primary,
    marginBottom: spacing[2],
  },
  emptyStateDescription: {
    ...typography.variants.bodySmall,
    color: colors.light.text.secondary,
    textAlign: "center",
  },
});
