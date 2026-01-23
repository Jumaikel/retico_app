/**
 * Reservations Stack Layout
 * Maneja rutas de reservaciones: detalle y flujo de creación
 */

import { Stack } from "expo-router";

export default function ReservationsLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
      }}
    >
      {/* Detalle de reserva existente */}
      <Stack.Screen name="[id]" />
      
      {/* Flujo de creación - 5 pasos */}
      <Stack.Screen name="select-court" />
      <Stack.Screen name="select-date" />
      <Stack.Screen name="select-time" />
      <Stack.Screen name="opponent" />
      <Stack.Screen name="confirm" />
    </Stack>
  );
}
