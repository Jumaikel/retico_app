/**
 * Root Layout
 * Configuración de providers globales, fuentes, y navegación raíz
 */

import "@/lib/silenceLogs";
import { Stack } from "expo-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { usePasswordRecovery } from "@/features/auth/hooks/usePasswordRecovery";
import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import { colors } from "@/styles/theme";
import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/authStore";

// Importar notificationHandler para configurar el comportamiento
import "@/features/notifications/notificationHandler";
import { useNotificationRouting } from "@/features/notifications/useNotificationRouting";
import { syncPushTokenToSupabase } from "@/features/notifications/syncPushToken";
import { usePaymentResume } from "@/features/payments/hooks";

// Create QueryClient instance
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 2,
    },
  },
});

function RootNavigator() {
  const { isProcessing, error } = usePasswordRecovery();
  const { user, isInitialized, initialize } = useAuthStore();
  const [isReady, setIsReady] = useState(false);

  // Hook para manejar la navegación de notificaciones
  useNotificationRouting();

  // Hook para reanudar pagos pendientes
  usePaymentResume();

  // Inicializar el store al montar la app
  useEffect(() => {
    const initAuth = async () => {
      if (!isInitialized) {
        await initialize();
      }
      setIsReady(true);
    };

    initAuth();
  }, []);

  // Sincronizar token push cuando hay usuario autenticado
  useEffect(() => {
    if (user?.id) {
      // Sincronizar token push al iniciar sesión
      syncPushTokenToSupabase(user.id).catch((err) => {
        console.warn("Error al sincronizar token push:", err);
      });
    }
  }, [user?.id]);

  // Mostrar loading mientras se inicializa el store
  if (!isReady) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
        <Text style={styles.loadingText}>Cargando...</Text>
      </View>
    );
  }

  // Mostrar loading mientras se procesa un link de recuperación
  if (isProcessing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
        <Text style={styles.loadingText}>
          Procesando recuperación de contraseña...
        </Text>
      </View>
    );
  }

  // Mostrar error si hubo algún problema
  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="(onboarding)" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(app)" />
      <Stack.Screen name="auth/callback" />
      <Stack.Screen name="auth/reset-password" />
      <Stack.Screen name="auth/select-role" />
      <Stack.Screen name="plans" />
      <Stack.Screen name="courts" />
      <Stack.Screen name="legal" />
      <Stack.Screen name="new-reservation" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <StatusBar style="auto" />
          <RootNavigator />
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.light.background.primary,
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
    color: colors.light.text.secondary,
    marginTop: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.light.background.primary,
    padding: 24,
  },
  errorText: {
    fontSize: 16,
    color: colors.semantic.error.main,
    textAlign: "center",
  },
});
