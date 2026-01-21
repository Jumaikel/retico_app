/**
 * Proposals Stack Layout
 * Rutas para propuestas
 */

import { Stack } from "expo-router";

export default function ProposalsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="create" />
      <Stack.Screen name="[proposalId]" />
    </Stack>
  );
}
