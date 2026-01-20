/**
 * Onboarding Layout
 * Stack para pantallas de onboarding (primera vez)
 */

import { Stack } from 'expo-router';

export default function OnboardingLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="first-splash" />
    </Stack>
  );
}
