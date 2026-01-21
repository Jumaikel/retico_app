/**
 * Reservations Stack Layout
 * Rutas para reservas
 */

import { Stack } from "expo-router";

export default function ReservationsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="[reservationId]" />
      <Stack.Screen name="[reservationId]-edit" />
    </Stack>
  );
}
