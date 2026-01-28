/**
 * Reservations Screen (Player Tab)
 * Ver mis reservas
 */

import React from "react";
import { View, StyleSheet, Text } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { colors, spacing, typography } from "@/styles/theme";
import { Header } from "@/components/layout/Header";
import PlayerBookingsScreen from "@/features/reservations/screens/PlayerBookingsScreen";
import { usePlayerBookings } from "@/features/reservations/hooks/usePlayerBookings";
import { LoadingState } from "@/components/ui/LoadingState";
import { Booking } from "@/features/reservations/types";

export default function PlayerReservationsRoute() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    courtId?: string;
    date?: string;
    time?: string;
  }>();
  const { bookings, loading, error, cancelBooking, refresh } =
    usePlayerBookings();
  const [refreshing, setRefreshing] = React.useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const handleOpenBooking = (booking: Booking) => {
    router.push(`/reservations/${booking.id}`);
  };

  const handleCancel = async (id: string) => {
    try {
      await cancelBooking(id);
    } catch (error) {
      console.error("Error al cancelar reserva:", error);
      // TODO: Mostrar mensaje de error al usuario
    }
  };

  if (loading) {
    return (
      <>
        <Header title="Mis Reservas" context="player" />
        <LoadingState />
      </>
    );
  }

  if (error) {
    return (
      <>
        <Header title="Mis Reservas" context="player" />
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Error al cargar reservas</Text>
          <Text style={styles.errorDescription}>{error}</Text>
        </View>
      </>
    );
  }

  return (
    <>
      <Header title="Mis Reservas" context="player" />
      <PlayerBookingsScreen
        bookings={bookings}
        onOpenBooking={handleOpenBooking}
        onCancel={handleCancel}
        initialCourtId={params.courtId}
        initialDate={params.date}
        initialTime={params.time}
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
