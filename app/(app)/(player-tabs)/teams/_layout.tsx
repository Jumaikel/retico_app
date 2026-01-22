import { Stack } from "expo-router";
import { colors } from "@/styles/theme";

export default function TeamsLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: {
          backgroundColor: colors.light.background.secondary,
        },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="[id]" />
      <Stack.Screen name="new" />
      <Stack.Screen name="[id]/edit" />
    </Stack>
  );
}
