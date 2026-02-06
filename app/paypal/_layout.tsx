import { Stack } from "expo-router";

export default function PayPalLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        presentation: "card",
        animation: "slide_from_right",
      }}
    >
      <Stack.Screen name="processing" />
      <Stack.Screen name="success" />
      <Stack.Screen name="failure" />
    </Stack>
  );
}
