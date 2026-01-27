/**
 * OAuth Callback Screen
 * Maneja el callback de OAuth (Google, etc.) después de la autenticación
 */

import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import * as Linking from "expo-linking";
import { supabase } from "@/lib/supabase/client";
import { UsersRepositoryImpl } from "@/datasources/repositories/users.repository.impl";
import { useAuthStore } from "@/store/authStore";
import { colors, spacing, typography } from "@/styles/theme";
import { AlertCircle } from "lucide-react-native";
import { GradientButton } from "@/components/ui/GradientButton";
import { parseHashParams } from "@/utils/urlHelpers";

const usersRepo = new UsersRepositoryImpl();

export default function OAuthCallbackScreen() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Obtener el URL actual
        const url = await Linking.getInitialURL();
        console.log("Callback URL:", url);

        // Intentar obtener la sesión actual
        // (puede estar ya establecida por signInWithGoogleOAuth)
        let { data: sessionData, error: sessionError } =
          await supabase.auth.getSession();

        // Si no hay sesión, intentar parsear tokens del URL
        if (!sessionData?.session) {
          if (url) {
            const params = parseHashParams(url);
            console.log("Params parseados:", params);

            // Si hay tokens en el hash, establecer la sesión
            if (params.access_token && params.refresh_token) {
              console.log("Estableciendo sesión con tokens del URL...");
              const { error: setSessionError } = await supabase.auth.setSession(
                {
                  access_token: params.access_token,
                  refresh_token: params.refresh_token,
                },
              );

              if (setSessionError) {
                throw new Error(
                  setSessionError.message || "Error al establecer la sesión",
                );
              }

              // Obtener la sesión recién establecida
              const result = await supabase.auth.getSession();
              sessionData = result.data;
              sessionError = result.error;
            } else if (params.code) {
              console.log("Intercambiando código por sesión...");
              const { error: exchangeError } =
                await supabase.auth.exchangeCodeForSession(url);

              if (exchangeError) {
                throw new Error(
                  exchangeError.message ||
                    "Error al intercambiar código por sesión",
                );
              }

              // Obtener la sesión recién establecida
              const result = await supabase.auth.getSession();
              sessionData = result.data;
              sessionError = result.error;
            }
          }
        }

        // Verificar que tenemos una sesión válida
        if (sessionError || !sessionData?.session) {
          throw new Error(
            "No se pudo obtener una sesión válida. Por favor, intenta iniciar sesión nuevamente.",
          );
        }

        console.log("Sesión obtenida:", sessionData.session.user.email);

        // Obtener datos del usuario autenticado
        const { data: authData, error: authError } =
          await supabase.auth.getUser();

        if (authError || !authData.user) {
          throw new Error("No se pudo obtener el usuario autenticado");
        }

        console.log("Usuario autenticado:", authData.user.email);

        // Buscar usuario en nuestra base de datos
        const user = await usersRepo.getByEmail(authData.user.email || "");

        if (!user) {
          throw new Error(
            "Usuario no encontrado en la base de datos. Por favor, intenta iniciar sesión nuevamente.",
          );
        }

        console.log("Usuario encontrado en BD:", user.id);

        // Crear objeto AuthUser para el store
        const authUser = {
          authUid: authData.user.id,
          email: authData.user.email || "",
          provider:
            (authData.user.app_metadata?.provider as string)?.toUpperCase() ===
            "GOOGLE"
              ? ("GOOGLE" as const)
              : ("LOCAL" as const),
          metadata: authData.user.user_metadata || null,
        };

        // Guardar en el store
        await setAuth(user, authUser);
        console.log("Usuario guardado en store");

        // Pequeño delay para asegurar que el estado se guardó
        await new Promise((resolve) => setTimeout(resolve, 100));

        // Redirigir según el rol del usuario
        console.log("Redirigiendo según rol:", user.roleId);
        if (user.roleId === 2) {
          router.replace("/(app)/(admin-tabs)/dashboard");
        } else {
          router.replace("/(app)/(player-tabs)/home");
        }
      } catch (err: any) {
        console.error("Error en OAuth callback:", err);
        setError(err.message || "Error al procesar el inicio de sesión");
      }
    };

    handleCallback();
  }, [router, setAuth]);

  const handleGoToLogin = () => {
    router.replace("/(auth)/login");
  };

  if (error) {
    return (
      <View style={styles.container}>
        <View style={styles.errorContainer}>
          <View style={styles.errorIcon}>
            <AlertCircle size={48} color={colors.semantic.error.main} />
          </View>

          <Text style={styles.errorTitle}>Error de Autenticación</Text>

          <Text style={styles.errorText}>{error}</Text>

          <GradientButton size="lg" onPress={handleGoToLogin}>
            Volver al inicio de sesión
          </GradientButton>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.brand.primary} />
      <Text style={styles.loadingText}>Completando inicio de sesión...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: spacing.screen.horizontal,
  },
  loadingText: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    marginTop: spacing[4],
    textAlign: "center",
  },
  errorContainer: {
    alignItems: "center",
    gap: spacing[4],
    padding: spacing[6],
    backgroundColor: colors.light.background.secondary,
    borderRadius: 16,
    maxWidth: 400,
  },
  errorIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.semantic.error.bg,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing[4],
  },
  errorTitle: {
    ...typography.variants.h2,
    color: colors.light.text.primary,
    marginBottom: spacing[2],
    textAlign: "center",
  },
  errorText: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    textAlign: "center",
    marginBottom: spacing[6],
  },
});
