/**
 * Teams Stack Layout
 * Rutas para equipos
 */

import { Stack } from 'expo-router';

export default function TeamsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="create" />
      <Stack.Screen name="[teamId]" />
      <Stack.Screen name="[teamId]-members" />
    </Stack>
  );
}
