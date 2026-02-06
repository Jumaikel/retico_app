import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { HeaderBar } from "@/features/profile";
import { colors, spacing } from "@/styles/theme";
import { usePayPalSubscription } from "@/features/payments/hooks";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuthStore } from "@/store/authStore";
import { useActiveSubscription } from "@/features/profile/hooks";

export default function PaymentMethodScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const params = useLocalSearchParams<{
    planId: string;
    planName: string;
    price: string;
    from?: string;
  }>();

  const {
    isProcessing,
    error,
    initiateSubscription: initiatePayPalSubscription,
    clearError,
  } = usePayPalSubscription();

  const planId = parseInt(params.planId);
  const planName = params.planName;
  const price = parseFloat(params.price);

  // Verificar si hay suscripción pendiente en BD
  const { data: activeSubscription, isLoading: isLoadingSubscription } =
    useActiveSubscription(user?.id);

  const isPendingSubscription =
    activeSubscription?.subscription?.status === "PENDIENTE_PAGO";
  const isPendingSamePlan =
    isPendingSubscription &&
    activeSubscription?.subscription?.planId === planId;

  const handlePayPal = async () => {
    // Si hay una suscripción pendiente del mismo plan, informar al usuario
    if (isPendingSamePlan) {
      Alert.alert(
        "Pago pendiente",
        "Ya tienes un pago pendiente para este plan. ¿Deseas continuar con el proceso de pago?",
        [
          {
            text: "Cancelar",
            style: "cancel",
          },
          {
            text: "Continuar",
            onPress: async () => {
              try {
                // Simplemente iniciar el flujo - el backend manejará la suscripción existente
                await initiatePayPalSubscription(
                  planId,
                  planName,
                  price,
                  params.from,
                );
              } catch (error) {
                console.error("Error iniciando PayPal:", error);
              }
            },
          },
        ],
      );
      return;
    }

    // Si hay una suscripción pendiente de otro plan, advertir
    if (isPendingSubscription && activeSubscription?.plan) {
      Alert.alert(
        "Suscripción pendiente",
        `Tienes un pago pendiente para el plan "${activeSubscription.plan.name}". Para cambiar de plan, primero debes completar o cancelar ese pago.`,
        [
          {
            text: "Entendido",
            style: "cancel",
          },
          {
            text: "Ir a Mi Suscripción",
            onPress: () => {
              router.replace("/(app)/subscription");
            },
          },
        ],
      );
      return;
    }

    // Si no hay problemas, proceder normalmente
    try {
      await initiatePayPalSubscription(planId, planName, price, params.from);
    } catch (error) {
      console.error("Error iniciando PayPal:", error);
      Alert.alert(
        "Error",
        "No se pudo iniciar el proceso de pago. Intenta nuevamente.",
      );
    }
  };

  const handleBack = () => {
    if (params.from === "subscription") {
      // Si viene desde cambio de plan, volver a planes con el contexto
      router.back();
    } else {
      // Si viene desde selección inicial, volver a planes
      router.back();
    }
  };

  React.useEffect(() => {
    if (error) {
      Alert.alert("Error en el pago", error, [
        {
          text: "OK",
          onPress: clearError,
        },
      ]);
    }
  }, [error, clearError]);

  if (isLoadingSubscription) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "white" }}>
        <HeaderBar title="Método de pago" onPressLeft={handleBack} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.brand.primary} />
          <Text style={styles.loadingText}>Verificando estado...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "white" }}>
      <HeaderBar title="Método de pago" onPressLeft={handleBack} />

      <View style={styles.content}>
        {/* Pending Payment Warning */}
        {isPendingSubscription && (
          <View
            style={[
              styles.warningBanner,
              isPendingSamePlan
                ? styles.warningBannerInfo
                : styles.warningBannerWarning,
            ]}
          >
            <Ionicons
              name={
                isPendingSamePlan ? "information-circle" : "warning-outline"
              }
              size={24}
              color={
                isPendingSamePlan
                  ? colors.light.status.info
                  : colors.light.status.warning
              }
            />
            <View style={styles.warningContent}>
              <Text style={styles.warningTitle}>
                {isPendingSamePlan
                  ? "Pago pendiente"
                  : "Tienes otro pago pendiente"}
              </Text>
              <Text style={styles.warningText}>
                {isPendingSamePlan
                  ? "Ya iniciaste el proceso de pago para este plan. Puedes continuar con el pago pendiente."
                  : `Tienes un pago pendiente para el plan "${activeSubscription?.plan?.name}". Completa o cancela ese pago antes de seleccionar otro plan.`}
              </Text>
            </View>
          </View>
        )}

        {/* Plan Summary */}
        <View style={styles.planSummary}>
          <Text style={styles.summaryLabel}>Plan seleccionado</Text>
          <Text style={styles.planName}>{planName}</Text>
          <Text style={styles.planPrice}>
            ₡{price.toLocaleString("es-CR")}
            <Text style={styles.pricePeriod}>/mes</Text>
          </Text>
        </View>

        {/* Payment Methods Section */}
        <View style={styles.methodsContainer}>
          <Text style={styles.sectionTitle}>Selecciona método de pago</Text>
          <Text style={styles.sectionSubtitle}>
            Elige cómo deseas pagar tu suscripción
          </Text>

          {/* PayPal Button */}
          <TouchableOpacity
            style={[
              styles.methodCard,
              isProcessing && styles.methodCardDisabled,
            ]}
            onPress={handlePayPal}
            disabled={isProcessing}
            activeOpacity={0.7}
          >
            <View style={styles.methodContent}>
              <View style={styles.methodIconContainer}>
                <Ionicons name="logo-paypal" size={32} color="***REMOVED***0070BA" />
              </View>
              <View style={styles.methodInfo}>
                <Text style={styles.methodName}>PayPal</Text>
                <Text style={styles.methodDescription}>
                  Pago seguro con PayPal
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={24}
                color={colors.light.text.tertiary}
              />
            </View>
          </TouchableOpacity>

          {/* Coming Soon - Credit Card */}
          <View style={[styles.methodCard, styles.methodCardDisabled]}>
            <View style={styles.methodContent}>
              <View style={styles.methodIconContainer}>
                <Ionicons
                  name="card"
                  size={32}
                  color={colors.light.text.disabled}
                />
              </View>
              <View style={styles.methodInfo}>
                <Text style={[styles.methodName, styles.methodNameDisabled]}>
                  Tarjeta de crédito/débito
                </Text>
                <Text style={styles.methodDescription}>Próximamente</Text>
              </View>
              <View style={styles.comingSoonBadge}>
                <Text style={styles.comingSoonText}>Próximamente</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Security Note */}
        <View style={styles.securityNote}>
          <Ionicons
            name="shield-checkmark"
            size={20}
            color={colors.light.status.success}
          />
          <Text style={styles.securityText}>
            Todos los pagos son procesados de forma segura
          </Text>
        </View>

        {/* Processing Indicator */}
        {isProcessing && (
          <View style={styles.processingContainer}>
            <Text style={styles.processingText}>Redirigiendo a PayPal...</Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: spacing[4],
  },
  loadingText: {
    fontSize: 16,
    color: colors.light.text.secondary,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.screen.horizontal,
    paddingTop: spacing[6],
  },
  warningBanner: {
    flexDirection: "row",
    padding: spacing[4],
    borderRadius: 12,
    marginBottom: spacing[6],
    gap: spacing[3],
  },
  warningBannerInfo: {
    backgroundColor: colors.light.status.info + "15",
    borderWidth: 1,
    borderColor: colors.light.status.info + "40",
  },
  warningBannerWarning: {
    backgroundColor: colors.light.status.warning + "15",
    borderWidth: 1,
    borderColor: colors.light.status.warning + "40",
  },
  warningContent: {
    flex: 1,
    gap: spacing[1],
  },
  warningTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.light.text.primary,
  },
  warningText: {
    fontSize: 14,
    color: colors.light.text.secondary,
    lineHeight: 20,
  },
  planSummary: {
    backgroundColor: colors.light.background.secondary,
    borderRadius: 16,
    padding: spacing[5],
    marginBottom: spacing[8],
    borderWidth: 1,
    borderColor: colors.light.border.light,
  },
  summaryLabel: {
    fontSize: 14,
    color: colors.light.text.secondary,
    marginBottom: spacing[2],
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  planName: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.light.text.primary,
    marginBottom: spacing[1],
  },
  planPrice: {
    fontSize: 32,
    fontWeight: "800",
    color: colors.brand.primary,
  },
  pricePeriod: {
    fontSize: 18,
    fontWeight: "400",
    color: colors.light.text.secondary,
  },
  methodsContainer: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.light.text.primary,
    marginBottom: spacing[2],
  },
  sectionSubtitle: {
    fontSize: 14,
    color: colors.light.text.secondary,
    marginBottom: spacing[5],
    lineHeight: 20,
  },
  methodCard: {
    backgroundColor: colors.light.background.secondary,
    borderRadius: 12,
    padding: spacing[4],
    marginBottom: spacing[3],
    borderWidth: 1.5,
    borderColor: colors.light.border.medium,
  },
  methodCardDisabled: {
    opacity: 0.5,
  },
  methodContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  methodIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: colors.light.background.primary,
    justifyContent: "center",
    alignItems: "center",
    marginRight: spacing[3],
  },
  methodInfo: {
    flex: 1,
  },
  methodName: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.light.text.primary,
    marginBottom: spacing[1],
  },
  methodNameDisabled: {
    color: colors.light.text.disabled,
  },
  methodDescription: {
    fontSize: 14,
    color: colors.light.text.secondary,
  },
  comingSoonBadge: {
    backgroundColor: colors.light.status.warning + "20",
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1],
    borderRadius: 6,
  },
  comingSoonText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.light.status.warning,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  securityNote: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing[4],
    gap: spacing[2],
  },
  securityText: {
    fontSize: 14,
    color: colors.light.text.secondary,
  },
  processingContainer: {
    position: "absolute",
    bottom: spacing[6],
    left: spacing.screen.horizontal,
    right: spacing.screen.horizontal,
    backgroundColor: colors.brand.primary,
    padding: spacing[4],
    borderRadius: 12,
    alignItems: "center",
  },
  processingText: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.light.background.primary,
  },
});
