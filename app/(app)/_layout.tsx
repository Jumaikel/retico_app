import { Stack } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

export default function AppLayout() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "white" }}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(player-tabs)" />
        <Stack.Screen name="(admin-tabs)" />
        <Stack.Screen name="reservations" />
        <Stack.Screen name="profile/index" />
        <Stack.Screen name="settings/index" />
        <Stack.Screen name="support/index" />
        <Stack.Screen name="paywall/index" />
        <Stack.Screen name="logout/index" />
        <Stack.Screen name="notifications/index" />
      </Stack>
    </SafeAreaView>
  );
}
