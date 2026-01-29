import { Stack } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

export default function AppLayout() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "white" }}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(player-tabs)" />
        <Stack.Screen name="(admin-tabs)" />
        <Stack.Screen name="reservations" />
        <Stack.Screen name="profile" />
        <Stack.Screen name="settings" />
        <Stack.Screen name="support" />
        <Stack.Screen name="paywall" />
        <Stack.Screen name="logout" />
        <Stack.Screen name="notifications" />
      </Stack>
    </SafeAreaView>
  );
}
