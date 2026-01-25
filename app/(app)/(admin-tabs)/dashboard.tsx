/**
 * Dashboard Screen (Admin Tab)
 * Panel de administración con calendario de reservas
 */

import React from "react";
import { useRouter } from "expo-router";
import { Header } from "@/components/layout/Header";
import { CalendarView } from "@/features/reservations/components/CalendarView";
import { useCalendarBookings } from "@/features/reservations/hooks/useCalendarBookings";
import { LoadingState } from "@/components/ui/LoadingState";
import { View, Text, StyleSheet } from "react-native";
import { colors, spacing, typography } from "@/styles/theme";
import type { BookingEvent } from "@/types/entities/booking";

export default function DashboardScreen() {
  const router = useRouter();
  const { bookings, courts, loading, error, refresh } = useCalendarBookings();
  const [refreshing, setRefreshing] = React.useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const handleBookingPress = (booking: BookingEvent) => {
    // Navegar al tab de reservas con filtros aplicados
    router.push({
      pathname: "/(app)/(admin-tabs)/reservations",
      params: {
        courtId: booking.courtId.toString(),
        date: booking.date,
        time: `${booking.startTime} - ${booking.endTime}`,
      },
    });
  };

  if (loading) {
    return (
      <>
        <Header title="Calendario de Reservas" context="admin" />
        <LoadingState />
      </>
    );
  }

  if (error) {
    return (
      <>
        <Header title="Calendario de Reservas" context="admin" />
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Error al cargar calendario</Text>
          <Text style={styles.errorDescription}>{error}</Text>
        </View>
      </>
    );
  }

  return (
    <>
      <Header title="Calendario de Reservas" context="admin" />
      <CalendarView
        bookings={bookings}
        courts={courts}
        onBookingPress={handleBookingPress}
        refreshing={refreshing}
        onRefresh={handleRefresh}
      />
    </>
  );
}

const styles = StyleSheet.create({
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: spacing[4],
    backgroundColor: colors.light.surface.primary,
  },
  errorText: {
    ...typography.variants.h5,
    color: colors.semantic.error.main,
    marginBottom: spacing[2],
  },
  errorDescription: {
    ...typography.variants.bodySmall,
    color: colors.light.text.secondary,
    textAlign: "center",
  },
});
