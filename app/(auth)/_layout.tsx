/**
 * Auth Layout
 * Stack para pantallas de autenticación
 */

import { Stack } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

export default function AuthLayout() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "white" }}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />
        <Stack.Screen name="recover" />
        <Stack.Screen name="reset-password" />
      </Stack>
    </SafeAreaView>
  );
}
