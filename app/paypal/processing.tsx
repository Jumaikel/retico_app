import React, { useEffect, useState, useCallback, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Pressable,
  Alert,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import {
  syncPayPalSubscription,
  isSubscriptionStatusFinal,
  isSubscriptionStatusSuccess,
  isSubscriptionStatusFailed,
  getSubscriptionStatusMessage,
} from "@/features/payments/services";
import {
  clearPendingPayment,
  getPendingPayment,
} from "@/features/payments/utils";

// Importar sistema de diseño según ESTANDARES.md
import { colors } from "@/styles/theme/colors";
import { spacing } from "@/styles/theme/spacing";

const POLLING_INTERVAL = 3000; // 3 segundos
const MAX_POLLING_ATTEMPTS = 30; // 90 segundos total
const TIMEOUT_MS = 90000; // 90 segundos

type ProcessingState =
  | "loading"
  | "polling"
  | "success"
  | "failed"
  | "timeout"
  | "error";

export default function PayPalProcessingScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    subscription_id?: string;
    plan_name?: string;
    plan_price?: string;
  }>();

  const [state, setState] = useState<ProcessingState>("loading");
  const [statusMessage, setStatusMessage] = useState(
    "Conectando con PayPal...",
  );
  const [attempts, setAttempts] = useState(0);
  const [subscriptionId, setSubscriptionId] = useState<string | null>(null);
  const [planName, setPlanName] = useState<string | null>(null);
  const [planPrice, setPlanPrice] = useState<string | null>(null);

  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isMountedRef = useRef(true);

  // Limpiar intervalos y timeouts
  const clearTimers = useCallback(() => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  // Función para sincronizar con PayPal
  const syncSubscription = useCallback(
    async (subId: string) => {
      try {
        console.log("[PayPalProcessing] Sincronizando, intento:", attempts + 1);

        const response = await syncPayPalSubscription(subId);

        if (!isMountedRef.current) return;

        console.log("[PayPalProcessing] Respuesta sync:", {
          paypal_status: response.paypal_status,
          mapped_estado: response.mapped_estado,
        });

        // Actualizar mensaje de estado
        const message = getSubscriptionStatusMessage(response.mapped_estado);
        setStatusMessage(message);

        // Verificar si el estado es final
        if (isSubscriptionStatusFinal(response.mapped_estado)) {
          clearTimers();

          if (isSubscriptionStatusSuccess(response.mapped_estado)) {
            // Éxito - limpiar pago pendiente y navegar
            await clearPendingPayment();
            setState("success");

            // Navegar a pantalla de éxito después de un breve delay
            setTimeout(() => {
              if (isMountedRef.current) {
                router.replace({
                  pathname: "/paypal/success",
                  params: {
                    subscription_id: subId,
                    plan_name: planName || "Plan seleccionado",
                    plan_price: planPrice || "0",
                  },
                });
              }
            }, 1000);
          } else if (isSubscriptionStatusFailed(response.mapped_estado)) {
            // Fallo
            await clearPendingPayment();
            setState("failed");

            setTimeout(() => {
              if (isMountedRef.current) {
                router.replace({
                  pathname: "/paypal/failure",
                  params: {
                    reason: response.mapped_estado.toLowerCase(),
                    subscription_id: subId,
                    message: message,
                  },
                });
              }
            }, 1000);
          }
        } else {
          // Estado no final, continuar polling
          setAttempts((prev) => prev + 1);
        }
      } catch (error) {
        console.error("[PayPalProcessing] Error sincronizando:", error);

        if (!isMountedRef.current) return;

        // Si hay error de red, seguir intentando hasta el timeout
        setStatusMessage("Reintentando conexión...");
        setAttempts((prev) => prev + 1);
      }
    },
    [attempts, clearTimers, router, planName, planPrice],
  );

  // Inicializar datos
  useEffect(() => {
    const initData = async () => {
      console.log("[PayPalProcessing] Inicializando con params:", params);

      let subId = params.subscription_id;
      let pName = params.plan_name;
      let pPrice = params.plan_price;

      // Si no hay subscription_id en params, intentar recuperar de AsyncStorage
      if (!subId) {
        const pendingPayment = await getPendingPayment();
        if (pendingPayment) {
          subId = pendingPayment.subscriptionId;
          pName = pendingPayment.planName;
          pPrice = pendingPayment.planPrice.toString();
        }
      }

      if (!subId) {
        Alert.alert("Error", "No se encontró información de la suscripción", [
          {
            text: "Volver",
            onPress: () => router.replace("/plans/select"),
          },
        ]);
        return;
      }

      setSubscriptionId(subId);
      setPlanName(pName || null);
      setPlanPrice(pPrice || null);

      // Iniciar polling
      setState("polling");
      setStatusMessage("Esperando confirmación de PayPal...");
    };

    initData();
  }, [params, router]);

  // Configurar polling y timeout
  useEffect(() => {
    if (state !== "polling" || !subscriptionId) return;

    console.log("[PayPalProcessing] Iniciando polling para:", subscriptionId);

    // Primera sincronización inmediata
    syncSubscription(subscriptionId);

    // Configurar intervalo de polling
    pollingIntervalRef.current = setInterval(() => {
      if (attempts >= MAX_POLLING_ATTEMPTS) {
        clearTimers();
        setState("timeout");
        setStatusMessage("El proceso está tomando más tiempo de lo esperado");
        return;
      }

      syncSubscription(subscriptionId);
    }, POLLING_INTERVAL);

    // Configurar timeout máximo
    timeoutRef.current = setTimeout(() => {
      if (isMountedRef.current) {
        clearTimers();
        setState("timeout");
        setStatusMessage("El proceso está tomando más tiempo de lo esperado");
      }
    }, TIMEOUT_MS);

    return () => {
      clearTimers();
    };
  }, [state, subscriptionId, syncSubscription, attempts, clearTimers]);

  // Cleanup al desmontar
  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      clearTimers();
    };
  }, [clearTimers]);

  // Handlers
  const handleRetry = async () => {
    if (!subscriptionId) return;

    setAttempts(0);
    setState("polling");
    setStatusMessage("Reintentando...");
  };

  const handleGoHome = async () => {
    Alert.alert(
      "¿Cancelar proceso?",
      "Tu pago puede estar procesándose. ¿Estás seguro de salir?",
      [
        {
          text: "Continuar esperando",
          style: "cancel",
        },
        {
          text: "Cancelar y salir",
          style: "destructive",
          onPress: async () => {
            // Limpiar timers
            clearTimers();
            // Limpiar pago pendiente
            await clearPendingPayment();
            // Navegar de vuelta
            router.replace("/plans/select");
          },
        },
      ],
    );
  };

  const handleCheckStatus = async () => {
    if (!subscriptionId) return;
    await syncSubscription(subscriptionId);
  };

  // Renderizado según estado
  const renderContent = () => {
    if (state === "loading" || state === "polling") {
      return (
        <>
          <ActivityIndicator size="large" color={colors.brand.primary} />
          <Text style={styles.title}>Procesando pago</Text>
          <Text style={styles.message}>{statusMessage}</Text>
          <Text style={styles.subMessage}>
            Esto puede tomar algunos segundos. No cierres esta pantalla.
          </Text>

          {attempts > 5 && (
            <View style={styles.progressContainer}>
              <Text style={styles.progressText}>
                Intento {attempts} de {MAX_POLLING_ATTEMPTS}
              </Text>
            </View>
          )}

          <Pressable
            style={({ pressed }) => [
              styles.button,
              styles.cancelButton,
              pressed && styles.buttonPressed,
              { marginTop: spacing[8] },
            ]}
            onPress={handleGoHome}
          >
            <Text style={styles.buttonTextCancel}>Cancelar proceso</Text>
          </Pressable>
        </>
      );
    }

    if (state === "success") {
      return (
        <>
          <View style={styles.iconContainer}>
            <Text style={styles.successIcon}>✅</Text>
          </View>
          <Text style={styles.title}>¡Pago confirmado!</Text>
          <Text style={styles.message}>
            Tu suscripción se activará en unos momentos
          </Text>
        </>
      );
    }

    if (state === "failed") {
      return (
        <>
          <View style={styles.iconContainer}>
            <Text style={styles.errorIcon}>❌</Text>
          </View>
          <Text style={styles.title}>Pago no completado</Text>
          <Text style={styles.message}>{statusMessage}</Text>

          <Pressable
            style={({ pressed }) => [
              styles.button,
              styles.primaryButton,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => router.replace("/plans/select")}
          >
            <Text style={styles.buttonText}>Volver a planes</Text>
          </Pressable>
        </>
      );
    }

    if (state === "timeout") {
      return (
        <>
          <View style={styles.iconContainer}>
            <Text style={styles.warningIcon}>⏱️</Text>
          </View>
          <Text style={styles.title}>Verificación en progreso</Text>
          <Text style={styles.message}>{statusMessage}</Text>
          <Text style={styles.subMessage}>
            Tu pago puede estar procesándose. Puedes verificar el estado
            manualmente o esperar unos minutos.
          </Text>

          <View style={styles.buttonGroup}>
            <Pressable
              style={({ pressed }) => [
                styles.button,
                styles.primaryButton,
                pressed && styles.buttonPressed,
              ]}
              onPress={handleCheckStatus}
            >
              <Text style={styles.buttonText}>Verificar estado</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.button,
                styles.secondaryButton,
                pressed && styles.buttonPressed,
              ]}
              onPress={handleRetry}
            >
              <Text style={styles.buttonTextSecondary}>Reintentar</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.button,
                styles.tertiaryButton,
                pressed && styles.buttonPressed,
              ]}
              onPress={handleGoHome}
            >
              <Text style={styles.buttonTextTertiary}>Ir al inicio</Text>
            </Pressable>
          </View>
        </>
      );
    }

    return null;
  };

  return <View style={styles.container}>{renderContent()}</View>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: spacing.screen.horizontal,
  },
  iconContainer: {
    marginBottom: spacing[6],
  },
  successIcon: {
    fontSize: 80,
  },
  errorIcon: {
    fontSize: 80,
  },
  warningIcon: {
    fontSize: 80,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.light.text.primary,
    marginTop: spacing[6],
    marginBottom: spacing[3],
    textAlign: "center",
  },
  message: {
    fontSize: 16,
    color: colors.light.text.secondary,
    textAlign: "center",
    marginBottom: spacing[2],
    lineHeight: 24,
  },
  subMessage: {
    fontSize: 14,
    color: colors.light.text.tertiary,
    textAlign: "center",
    marginTop: spacing[2],
    lineHeight: 20,
    paddingHorizontal: spacing[4],
  },
  progressContainer: {
    marginTop: spacing[6],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    backgroundColor: colors.light.background.secondary,
    borderRadius: 8,
  },
  progressText: {
    fontSize: 12,
    color: colors.light.text.tertiary,
    textAlign: "center",
  },
  buttonGroup: {
    marginTop: spacing[8],
    width: "100%",
    gap: spacing[3],
  },
  button: {
    paddingVertical: spacing[4],
    paddingHorizontal: spacing[6],
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 50,
  },
  primaryButton: {
    backgroundColor: colors.brand.primary,
  },
  secondaryButton: {
    backgroundColor: colors.light.background.secondary,
    borderWidth: 1,
    borderColor: colors.light.border.strong,
  },
  tertiaryButton: {
    backgroundColor: "transparent",
  },
  cancelButton: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: colors.light.border.medium,
  },
  buttonPressed: {
    opacity: 0.7,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "***REMOVED***FFFFFF",
  },
  buttonTextSecondary: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.light.text.primary,
  },
  buttonTextCancel: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.light.text.secondary,
  },
  buttonTextTertiary: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.brand.primary,
  },
});
