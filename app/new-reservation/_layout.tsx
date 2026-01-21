/**
 * New Reservation Stack Layout
 */

import { Stack } from "expo-router";

export default function NewReservationLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="filters" />
      <Stack.Screen name="courts" />
      <Stack.Screen name="confirm" />
    </Stack>
  );
}
