/**
 * Subscription Management Screen
 * Pantalla de gestión de suscripciones y pagos
 */

import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  Pressable,
} from "react-native";
import { useRouter } from "expo-router";
import { ArrowLeft, RefreshCw } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { useAuthStore } from "@/store/authStore";
import { useActiveSubscription } from "@/features/profile/hooks";
import { isFreePlan } from "@/features/plans/services";
import { usePaymentHistory, useSubscriptionManagement } from "../hooks";
import {
  CurrentSubscriptionCard,
  PaymentHistoryList,
  ChangePlanModal,
} from "../components";
import { useQueryClient } from "@tanstack/react-query";

export default function SubscriptionManagementScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  const [showChangePlanModal, setShowChangePlanModal] = useState(false);

  // Hooks
  const {
    data: subscription,
    isLoading: isLoadingSubscription,
    refetch: refetchSubscription,
  } = useActiveSubscription(user?.id);

  const {
    data: payments = [],
    isLoading: isLoadingPayments,
    refetch: refetchPayments,
  } = usePaymentHistory(user?.id, 10);

  const { cancelSubscription, reactivateSubscription } =
    useSubscriptionManagement();

  const handleRefresh = () => {
    refetchSubscription();
    refetchPayments();
  };

  const handleCancelSubscription = () => {
    if (!subscription) return;

    Alert.alert(
      "Cancelar suscripción",
      "¿Estás seguro de que deseas cancelar tu suscripción? Podrás seguir usando el servicio hasta la fecha de vencimiento.",
      [
        { text: "No", style: "cancel" },
        {
          text: "Sí, cancelar",
          style: "destructive",
          onPress: () => cancelSubscription(subscription.subscription.id),
        },
      ],
    );
  };

  const handleReactivateSubscription = () => {
    if (!subscription) return;

    if (!isFreePlan(subscription.plan)) {
      const { id, name, price } = subscription.plan;
      router.push(
        `/payment-method?planId=${id}&planName=${encodeURIComponent(name)}&price=${price}&from=subscription`,
      );
      return;
    }

    Alert.alert(
      "Reactivar suscripción",
      "¿Deseas reactivar tu suscripción? Se renovará automáticamente cada mes.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Reactivar",
          onPress: () => reactivateSubscription(subscription.subscription.id),
        },
      ],
    );
  };

  const handleChangePlan = async (newPlanId: number) => {
    if (!subscription || !user?.roleId) return;

    // Obtener información del nuevo plan antes de cambiar
    const { getPlansByUserType } = await import("@/features/plans/services");
    const availablePlans = await getPlansByUserType(user.roleId);
    const newPlan = availablePlans.find((p) => p.id === newPlanId);

    if (!newPlan) {
      Alert.alert("Error", "No se pudo obtener la información del plan");
      return;
    }

    Alert.alert(
      "Cambiar plan",
      "Tu plan actual se cancelará y podrás proceder con el nuevo plan. Nota: Este proceso no cancela el pago actual en PayPal automáticamente.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Continuar",
          onPress: async () => {
            setShowChangePlanModal(false);

            try {
              // 1. Cancelar suscripción actual en la base de datos
              // Nota: Esto NO cancela la suscripción en PayPal
              await new Promise<void>((resolve, reject) => {
                cancelSubscription(subscription.subscription.id);
                // Esperar un momento para que se procese
                setTimeout(() => resolve(), 500);
              });

              // 2. Invalidar queries y esperar a que se refresquen
              await queryClient.invalidateQueries({
                queryKey: ["active-subscription"],
              });

              // Esperar un poco más para asegurar que el estado se actualizó
              await new Promise((resolve) => setTimeout(resolve, 500));

              // 3. Navegar a pantalla de método de pago
              router.push(
                `/payment-method?planId=${newPlanId}&planName=${encodeURIComponent(newPlan.name)}&price=${newPlan.price}&from=subscription`,
              );
            } catch (error: any) {
              console.error("[ChangePlan] Error al cambiar plan:", error);
              Alert.alert(
                "Error",
                error.message ||
                  "No se pudo cambiar el plan. Por favor, intenta nuevamente.",
              );
            }
          },
        },
      ],
    );
  };

  const handleSelectNewPlan = () => {
    router.push("/plans/select?from=subscription");
  };

  // Adaptar ActiveSubscriptionData a Subscription para el componente
  const adaptedSubscription: import("../services").Subscription | null =
    subscription
      ? {
          id: subscription.subscription.id,
          fechaInicio: subscription.subscription.startDate,
          fechaFin: subscription.subscription.endDate || null,
          estado: subscription.subscription.status as any,
          planId: subscription.subscription.planId,
          usuarioId: subscription.subscription.userId,
          plan: {
            id: subscription.plan.id,
            nombre: subscription.plan.name,
            descripcion: subscription.plan.description || null,
            precio: subscription.plan.price,
            tipo: (subscription.plan.type as "MENSUAL" | "ANUAL") || "MENSUAL",
            duracion: 30,
            tipoUsuario: subscription.plan.userTypeId,
            paypalPlanId: null,
          },
        }
      : null;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={8}
          style={styles.backButton}
        >
          <ArrowLeft size={24} color={colors.light.text.primary} />
        </Pressable>
        <Text style={styles.headerTitle}>Mi Suscripción</Text>
        <Pressable onPress={handleRefresh} hitSlop={8}>
          <RefreshCw size={24} color={colors.light.text.primary} />
        </Pressable>
      </View>

      {/* Content */}
      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Current Subscription */}
        <CurrentSubscriptionCard
          subscription={adaptedSubscription}
          isLoading={isLoadingSubscription}
          onChangePlan={
            subscription ? () => setShowChangePlanModal(true) : undefined
          }
          onCancel={subscription ? handleCancelSubscription : undefined}
          onReactivate={
            subscription?.subscription.status === "CANCELADA"
              ? handleReactivateSubscription
              : undefined
          }
        />

        {/* Select Plan Button - Mostrar si no hay suscripción */}
        {!subscription && !isLoadingSubscription && (
          <Pressable
            style={styles.selectPlanButton}
            onPress={handleSelectNewPlan}
          >
            <Text style={styles.selectPlanButtonText}>
              Ver planes disponibles
            </Text>
          </Pressable>
        )}

        {/* Payment History */}
        <PaymentHistoryList payments={payments} isLoading={isLoadingPayments} />

        {/* Info Note */}
        <View style={styles.infoNote}>
          <Text style={styles.infoNoteText}>
            Los pagos se procesan de forma segura a través de PayPal. Tu
            información financiera está protegida.
          </Text>
        </View>
      </ScrollView>

      {/* Change Plan Modal */}
      {subscription && adaptedSubscription && (
        <ChangePlanModal
          visible={showChangePlanModal}
          currentPlanId={subscription.subscription.planId}
          currentPlanPrice={subscription.plan.price}
          onClose={() => setShowChangePlanModal(false)}
          onSelectPlan={handleChangePlan}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    backgroundColor: colors.light.surface.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
  },
  backButton: {
    width: 40,
  },
  headerTitle: {
    ...typography.variants.h3,
    color: colors.light.text.primary,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: spacing[4],
    gap: spacing[4],
  },
  selectPlanButton: {
    backgroundColor: colors.brand.primary,
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
    borderRadius: 12,
    alignItems: "center",
  },
  selectPlanButtonText: {
    ...typography.variants.body,
    color: colors.light.surface.primary,
    fontWeight: "600",
  },
  infoNote: {
    backgroundColor: colors.semantic.info.light,
    padding: spacing[3],
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: colors.semantic.info.main,
  },
  infoNoteText: {
    ...typography.variants.caption,
    color: colors.light.text.secondary,
  },
});
