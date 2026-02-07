import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Pressable, ScrollView } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { colors } from "@/styles/theme/colors";
import { spacing } from "@/styles/theme/spacing";
import {
  getPendingPayment,
  clearPendingPayment,
} from "@/features/payments/utils/paymentStorage";

export default function PayPalFailureScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    reason?: string;
    subscription_id?: string;
    message?: string;
  }>();

  const [navigationContext, setNavigationContext] = useState<string | null>(
    null,
  );

  useEffect(() => {
    const loadContext = async () => {
      const pendingPayment = await getPendingPayment();
      if (pendingPayment?.from) {
        setNavigationContext(pendingPayment.from);
      }
      // Limpiar el pago pendiente ya que falló
      await clearPendingPayment();
    };
    loadContext();
  }, []);

  const getFailureDetails = () => {
    const reason = params.reason?.toLowerCase() || "unknown";

    const details: Record<
      string,
      { title: string; description: string; icon: string }
    > = {
      cancelled_by_user: {
        title: "Pago cancelado",
        description:
          "Cancelaste el proceso de pago en PayPal. No se realizó ningún cargo.",
        icon: "🚫",
      },
      cancelada: {
        title: "Suscripción cancelada",
        description:
          "La suscripción fue cancelada. No se realizó ningún cargo.",
        icon: "❌",
      },
      rechazada: {
        title: "Pago rechazado",
        description:
          "El pago fue rechazado. Verifica los datos de tu método de pago e intenta nuevamente.",
        icon: "⚠️",
      },
      suspendida: {
        title: "Suscripción suspendida",
        description:
          "La suscripción fue suspendida. Contacta con soporte para más información.",
        icon: "⏸️",
      },
      expirada: {
        title: "Sesión expirada",
        description:
          "La sesión de pago expiró. Por favor, intenta realizar el pago nuevamente.",
        icon: "⏱️",
      },
      unknown: {
        title: "Error en el pago",
        description:
          params.message ||
          "Ocurrió un error al procesar el pago. Por favor, intenta nuevamente.",
        icon: "❌",
      },
    };

    return details[reason] || details.unknown;
  };

  const failureDetails = getFailureDetails();

  const handleRetry = () => {
    // Si viene desde gestión de suscripción, volver allí
    if (navigationContext === "subscription") {
      router.replace("/(app)/subscription");
    } else {
      router.replace("/plans/select");
    }
  };

  const handleGoHome = () => {
    // Si viene desde gestión de suscripción, volver allí
    if (navigationContext === "subscription") {
      router.replace("/(app)/subscription");
    } else {
      router.replace("/");
    }
  };

  const handleContactSupport = () => {
    // Navegar a soporte o abrir email
    router.push("/(app)/support");
  };

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContainer}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.container}>
        {/* Icono de error */}
        <View style={styles.iconContainer}>
          <Text style={styles.errorIcon}>{failureDetails.icon}</Text>
        </View>

        {/* Título */}
        <Text style={styles.title}>{failureDetails.title}</Text>

        {/* Mensaje principal */}
        <Text style={styles.message}>{failureDetails.description}</Text>

        {/* Información adicional */}
        {params.subscription_id && (
          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>ID de referencia:</Text>
            <Text style={styles.infoValue} numberOfLines={1}>
              {params.subscription_id}
            </Text>
            <Text style={styles.infoHint}>
              Guarda este ID si necesitas contactar con soporte
            </Text>
          </View>
        )}

        {/* Sugerencias */}
        <View style={styles.suggestionsBox}>
          <Text style={styles.suggestionsTitle}>¿Qué puedes hacer?</Text>

          {params.reason?.toLowerCase() === "cancelled_by_user" ? (
            <>
              <View style={styles.suggestionItem}>
                <Text style={styles.suggestionBullet}>•</Text>
                <Text style={styles.suggestionText}>
                  Intenta realizar el pago nuevamente
                </Text>
              </View>
              <View style={styles.suggestionItem}>
                <Text style={styles.suggestionBullet}>•</Text>
                <Text style={styles.suggestionText}>
                  Explora las funciones gratuitas de ReTico
                </Text>
              </View>
            </>
          ) : (
            <>
              <View style={styles.suggestionItem}>
                <Text style={styles.suggestionBullet}>•</Text>
                <Text style={styles.suggestionText}>
                  Verifica los datos de tu método de pago
                </Text>
              </View>
              <View style={styles.suggestionItem}>
                <Text style={styles.suggestionBullet}>•</Text>
                <Text style={styles.suggestionText}>
                  Asegúrate de tener fondos suficientes
                </Text>
              </View>
              <View style={styles.suggestionItem}>
                <Text style={styles.suggestionBullet}>•</Text>
                <Text style={styles.suggestionText}>
                  Intenta con otro método de pago
                </Text>
              </View>
              <View style={styles.suggestionItem}>
                <Text style={styles.suggestionBullet}>•</Text>
                <Text style={styles.suggestionText}>
                  Contacta con soporte si el problema persiste
                </Text>
              </View>
            </>
          )}
        </View>

        {/* Botones */}
        <View style={styles.buttonGroup}>
          <Pressable
            style={({ pressed }) => [
              styles.button,
              styles.primaryButton,
              pressed && styles.buttonPressed,
            ]}
            onPress={handleRetry}
          >
            <Text style={styles.buttonText}>Intentar nuevamente</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.button,
              styles.secondaryButton,
              pressed && styles.buttonPressed,
            ]}
            onPress={handleContactSupport}
          >
            <Text style={styles.buttonTextSecondary}>Contactar soporte</Text>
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
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
    paddingTop: spacing[12],
    paddingHorizontal: spacing.screen.horizontal,
    paddingBottom: spacing[8],
    alignItems: "center",
  },
  iconContainer: {
    marginBottom: spacing[4],
  },
  errorIcon: {
    fontSize: 80,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: colors.light.text.primary,
    marginBottom: spacing[3],
    textAlign: "center",
  },
  message: {
    fontSize: 16,
    color: colors.light.text.secondary,
    textAlign: "center",
    lineHeight: 24,
    marginBottom: spacing[6],
    paddingHorizontal: spacing[4],
  },
  infoCard: {
    width: "100%",
    backgroundColor: colors.light.background.secondary,
    borderRadius: 12,
    padding: spacing[4],
    marginBottom: spacing[6],
    borderWidth: 1,
    borderColor: colors.light.border.light,
  },
  infoLabel: {
    fontSize: 12,
    color: colors.light.text.tertiary,
    marginBottom: spacing[1],
  },
  infoValue: {
    fontSize: 12,
    fontFamily: "monospace",
    color: colors.light.text.primary,
    marginBottom: spacing[2],
  },
  infoHint: {
    fontSize: 11,
    color: colors.light.text.tertiary,
    fontStyle: "italic",
  },
  suggestionsBox: {
    width: "100%",
    backgroundColor: "***REMOVED***fef3c7",
    borderRadius: 12,
    padding: spacing[4],
    marginBottom: spacing[8],
    borderWidth: 1,
    borderColor: "***REMOVED***fde68a",
  },
  suggestionsTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "***REMOVED***92400e",
    marginBottom: spacing[3],
  },
  suggestionItem: {
    flexDirection: "row",
    marginBottom: spacing[2],
    gap: spacing[2],
  },
  suggestionBullet: {
    fontSize: 14,
    color: "***REMOVED***92400e",
    fontWeight: "700",
  },
  suggestionText: {
    flex: 1,
    fontSize: 14,
    color: "***REMOVED***92400e",
    lineHeight: 20,
  },
  buttonGroup: {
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
  buttonTextTertiary: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.brand.primary,
  },
});
