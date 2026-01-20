/**
 * Messages Stack Layout
 * Rutas para mensajes
 */

import { Stack } from 'expo-router';

export default function MessagesLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="[threadId]" />
    </Stack>
  );
}
