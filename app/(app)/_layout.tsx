/**
 * App Layout
 * Layout principal de la aplicación (guest o autenticado)
 */

import { Stack } from "expo-router";

export default function AppLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(player-tabs)" />
      <Stack.Screen name="(admin-tabs)" />
      <Stack.Screen name="reservations" />
      <Stack.Screen name="profile" />
      <Stack.Screen name="settings" />
      <Stack.Screen name="support" />
      <Stack.Screen name="paywall" />
      <Stack.Screen name="logout" />
    </Stack>
  );
}
