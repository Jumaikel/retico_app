import React from "react";
import { Header } from "@/components/layout/Header";
import { useRouter, useLocalSearchParams } from "expo-router";
import AdminBookingsScreen from "@/features/reservations/screens/AdminBookingsScreen";
import { useAdminBookings } from "@/features/reservations/hooks/useAdminBookings";
import { LoadingState } from "@/components/ui/LoadingState";
import { View, Text, StyleSheet } from "react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { Booking } from "@/features/reservations/types";

export default function AdminReservationsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    courtId?: string;
    date?: string;
    time?: string;
  }>();
  const { bookings, loading, error, acceptBooking, rejectBooking, refresh } =
    useAdminBookings();
  const [refreshing, setRefreshing] = React.useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const handleOpenBooking = (booking: Booking) => {
    router.push(`/reservations/${booking.id}`);
  };

  const handleAccept = async (id: string) => {
    try {
      await acceptBooking(id);
    } catch (error) {
      console.error("Error al aceptar reserva:", error);
      // TODO: Mostrar mensaje de error al usuario
    }
  };

  const handleReject = async (id: string) => {
    try {
      await rejectBooking(id);
    } catch (error) {
      console.error("Error al rechazar reserva:", error);
      // TODO: Mostrar mensaje de error al usuario
    }
  };

  if (loading) {
    return (
      <>
        <Header title="Reservaciones" context="admin" />
        <LoadingState />
      </>
    );
  }

  if (error) {
    return (
      <>
        <Header title="Reservaciones" context="admin" />
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Error al cargar reservas</Text>
          <Text style={styles.errorDescription}>{error}</Text>
        </View>
      </>
    );
  }

  return (
    <>
      <Header title="Reservaciones" context="admin" />
      <AdminBookingsScreen
        bookings={bookings}
        onOpenBooking={handleOpenBooking}
        onAccept={handleAccept}
        onReject={handleReject}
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
