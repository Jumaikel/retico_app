/**
 * usePasswordRecovery Hook
 * Maneja el flujo de recuperación de contraseña mediante deep links
 */

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "expo-router";
import * as Linking from "expo-linking";
import { supabase } from "@/lib/supabase/client";
import { isPasswordRecoveryUrl, extractAuthTokens } from "@/utils/urlHelpers";

interface RecoveryState {
  isProcessing: boolean;
  isRecoveryMode: boolean;
  error: string | null;
}

export function usePasswordRecovery() {
  const router = useRouter();
  const [state, setState] = useState<RecoveryState>({
    isProcessing: false,
    isRecoveryMode: false,
    error: null,
  });

  const processRecoveryUrl = useCallback(
    async (url: string) => {
      // Verificar si es un link de recuperación
      if (!isPasswordRecoveryUrl(url)) {
        return;
      }

      setState((prev) => ({ ...prev, isProcessing: true, error: null }));

      try {
        // Extraer tokens del URL
        const tokens = extractAuthTokens(url);

        if (!tokens) {
          throw new Error("No se pudieron extraer los tokens de recuperación");
        }

        // Establecer sesión en Supabase
        const { error } = await supabase.auth.setSession({
          access_token: tokens.access_token,
          refresh_token: tokens.refresh_token,
        });

        if (error) {
          throw error;
        }

        // Marcar como modo de recuperación
        setState((prev) => ({
          ...prev,
          isProcessing: false,
          isRecoveryMode: true,
          error: null,
        }));

        // Navegar a la pantalla de reset password
        router.replace("/auth/reset-password");
      } catch (error: any) {
        console.error("Error al procesar URL de recuperación:", error);
        setState((prev) => ({
          ...prev,
          isProcessing: false,
          isRecoveryMode: false,
          error: error.message || "Error al procesar el link de recuperación",
        }));
      }
    },
    [router],
  );

  useEffect(() => {
    // Manejar URL inicial (cuando la app se abre desde el link)
    const handleInitialUrl = async () => {
      const url = await Linking.getInitialURL();
      if (url) {
        await processRecoveryUrl(url);
      }
    };

    // Manejar URLs cuando la app ya está abierta
    const handleUrlEvent = (event: { url: string }) => {
      processRecoveryUrl(event.url);
    };

    const subscription = Linking.addEventListener("url", handleUrlEvent);
    handleInitialUrl();

    return () => {
      subscription.remove();
    };
  }, [processRecoveryUrl]);

  return state;
}
