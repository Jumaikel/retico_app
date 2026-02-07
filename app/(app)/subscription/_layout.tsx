import { Stack } from "expo-router";
import { colors } from "@/styles/theme";

export default function SubscriptionLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: {
          backgroundColor: colors.light.background.primary,
        },
      }}
    />
  );
}
