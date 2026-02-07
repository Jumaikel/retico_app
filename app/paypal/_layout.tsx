import { Stack } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

export default function PayPalLayout() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "white" }}>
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
    </SafeAreaView>
  );
}
