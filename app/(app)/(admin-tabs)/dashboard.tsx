/**
 * Dashboard Screen (Admin Tab)
 * Panel de administración con calendario de reservas
 */

import { View, StyleSheet, Alert } from "react-native";
import { colors } from "@/styles/theme";
import { Header } from "@/components/layout/Header";
import { CalendarView } from "@/features/reservations/components/CalendarView";
import { mockBookings, mockCourts } from "@/features/reservations/data/mockData";
import type { BookingEvent } from "@/types/entities/booking";

export default function DashboardScreen() {
  const handleBookingPress = (booking: BookingEvent) => {
    // Aquí podrías navegar a una pantalla de detalle o mostrar un modal
    Alert.alert(
      'Detalle de Reserva',
      `Cancha: ${booking.courtName}\nUsuario: ${booking.userName}\nHora: ${booking.startTime} - ${booking.endTime}\nEstado: ${booking.status}`,
      [{ text: 'OK' }]
    );
  };

  return (
    <View style={styles.container}>
      <Header title="Calendario de Reservas" context="admin" />
      <CalendarView
        bookings={mockBookings}
        courts={mockCourts}
        onBookingPress={handleBookingPress}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
});
