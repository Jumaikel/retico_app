/**
 * Courts Stack Layout
 * Rutas de detalle y acciones de canchas
 */

import { Stack } from "expo-router";

export default function CourtsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="[courtId]" />
      <Stack.Screen name="[courtId]-reserve" />
      <Stack.Screen name="[courtId]-comments" />
      <Stack.Screen name="[courtId]-ratings" />
    </Stack>
  );
}
