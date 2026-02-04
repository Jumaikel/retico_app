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
  const { isAuthenticated, user, isInitialized } = useAuthStore();

  useEffect(() => {
    const redirectUser = async () => {
      // Esperar a que el store esté inicializado
      if (!isInitialized) {
        return;
      }

      if (!isAuthenticated || !user) {
        router.replace("/(auth)/login");
        return;
      }

      // Usuario autenticado - verificar si necesita seleccionar rol o plan
      try {
        // Si es usuario nuevo de Google (roleId = 1 por defecto)
        if (user.roleId === 1 && user.authProvider === "GOOGLE") {
          const { hasActiveSubscription } = await import(
            "@/features/plans/services"
          );
          const hasSub = await hasActiveSubscription(user.id);

          if (!hasSub) {
            // Usuario nuevo, redirigir a selección de rol
            router.replace(`/auth/select-role?userId=${user.id}`);
            return;
          }
        }

        // Verificar suscripción
        const { hasActiveSubscription } = await import(
          "@/features/plans/services"
        );
        const hasSub = await hasActiveSubscription(user.id);

        if (!hasSub) {
          // Sin suscripción, redirigir a planes
          router.replace("/plans/select");
          return;
        }

        // Todo OK, redirigir según rol
        if (user.roleId === 2 || user.roleId === 3) {
          router.replace("/(app)/(admin-tabs)/dashboard");
        } else {
          router.replace("/(app)/(player-tabs)/home");
        }
      } catch (error) {
        console.error("Error verificando estado del usuario:", error);
        // En caso de error, redirigir al login
        router.replace("/(auth)/login");
      }
    };

    redirectUser();
  }, [isAuthenticated, user, router, isInitialized]);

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
