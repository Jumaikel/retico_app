/**
 * Calendar View Component
 * Componente principal del calendario de reservas
 */

import React, { useState, useMemo } from "react";
import { View, StyleSheet, ScrollView, RefreshControl } from "react-native";
import { colors, spacing } from "@/styles/theme";
import { ReservationStatus } from "@/types/enums/ReservationStatus";
import type {
  BookingEvent,
  Court,
  CalendarViewMode,
  CalendarStats,
} from "@/types/entities/booking";

// Componentes
import { CalendarStatsView } from "./CalendarStats";
import { ViewModeToggle } from "./ViewModeToggle";
import { CalendarFilters } from "./CalendarFilters";
import { DateNavigation } from "./DateNavigation";
import { DayView } from "./DayView";
import { MonthView } from "./MonthView";

interface CalendarViewProps {
  bookings: BookingEvent[];
  courts: Court[];
  onBookingPress: (booking: BookingEvent) => void;
  refreshing?: boolean;
  onRefresh?: () => void;
}

export function CalendarView({
  bookings,
  courts,
  onBookingPress,
  refreshing = false,
  onRefresh,
}: CalendarViewProps) {
  const [viewMode, setViewMode] = useState<CalendarViewMode>("day");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedCourt, setSelectedCourt] = useState<number | null>(null);

  // Filtrar reservas según la cancha seleccionada
  const filteredBookings = useMemo(() => {
    if (!selectedCourt) return bookings;
    return bookings.filter((b) => b.courtId === selectedCourt);
  }, [bookings, selectedCourt]);

  // Calcular estadísticas
  const stats: CalendarStats = useMemo(() => {
    return {
      total: filteredBookings.length,
      confirmed: filteredBookings.filter((b) => b.status === ReservationStatus.ACCEPTED)
        .length,
      pending: filteredBookings.filter((b) => b.status === ReservationStatus.PENDING).length,
    };
  }, [filteredBookings]);

  // Obtener reservas para una fecha específica
  const getBookingsForDate = (date: Date): BookingEvent[] => {
    const dateStr = date.toISOString().split("T")[0];
    return filteredBookings.filter((b) => b.date === dateStr);
  };

  // Navegación de fechas
  const navigateDate = (direction: "prev" | "next") => {
    const newDate = new Date(selectedDate);
    if (viewMode === "day") {
      newDate.setDate(selectedDate.getDate() + (direction === "next" ? 1 : -1));
    } else {
      newDate.setMonth(
        selectedDate.getMonth() + (direction === "next" ? 1 : -1),
      );
    }
    setSelectedDate(newDate);
  };

  // Handler para cuando se selecciona un día en la vista de mes
  const handleDayPress = (date: Date) => {
    setSelectedDate(date);
    setViewMode("day");
  };

  // Handler para cuando se selecciona una fecha desde el picker
  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          onRefresh ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[colors.brand.primary]}
              tintColor={colors.brand.primary}
            />
          ) : undefined
        }
      >
        {/* Estadísticas */}
        <CalendarStatsView stats={stats} />

        {/* Selector de vista */}
        <ViewModeToggle viewMode={viewMode} onViewModeChange={setViewMode} />

        {/* Filtros */}
        <CalendarFilters
          courts={courts}
          selectedCourt={selectedCourt}
          onCourtChange={setSelectedCourt}
        />

        {/* Navegación de fechas */}
        <DateNavigation
          selectedDate={selectedDate}
          viewMode={viewMode}
          onNavigate={navigateDate}
          onDateSelect={handleDateSelect}
        />

        {/* Vista según el modo seleccionado */}
        {viewMode === "day" && (
          <DayView
            date={selectedDate}
            bookings={getBookingsForDate(selectedDate)}
            onBookingPress={onBookingPress}
          />
        )}

        {viewMode === "month" && (
          <MonthView
            selectedDate={selectedDate}
            bookings={filteredBookings}
            onDayPress={handleDayPress}
          />
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.secondary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing[4],
    gap: spacing[4],
  },
});
