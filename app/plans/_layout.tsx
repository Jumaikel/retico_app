import { Stack } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

export default function PlansLayout() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "white" }}>
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="select" />
      </Stack>
    </SafeAreaView>
  );
}
