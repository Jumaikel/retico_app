/**
 * Entry Point
 * Decide la ruta inicial basado en el estado de autenticación y onboarding
 */

import { useEffect } from "react";
import { useRouter } from "expo-router";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import { useAuthStore } from "@/store/authStore";
import { colors } from "@/styles/theme";

export default function Index() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    // TODO: Check AsyncStorage para sesión guardada y primera vez
    // Por ahora, ir directo al login para desarrollo
    setTimeout(() => {
      if (!isAuthenticated) {
        router.replace("/(auth)/login");
      } else {
        // Verificar rol y redirigir
        // TODO: Implementar lógica de roles
        router.replace("/(app)/(player-tabs)/home");
      }
    }, 100);
  }, [isAuthenticated, router]);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.brand.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
    alignItems: "center",
    justifyContent: "center",
  },
});
