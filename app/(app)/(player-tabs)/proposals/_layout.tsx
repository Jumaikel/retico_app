import { Stack } from "expo-router";
import { colors } from "@/styles/theme";

export default function ProposalsLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        headerStyle: {
          backgroundColor: colors.light.background.primary,
        },
        headerTintColor: colors.light.text.primary,
        contentStyle: {
          backgroundColor: colors.light.background.secondary,
        },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="[id]" />
      <Stack.Screen name="new" />
      <Stack.Screen name="[id]/participants" />
    </Stack>
  );
}
