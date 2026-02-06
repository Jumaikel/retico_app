import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { colors, spacing } from "@/styles/theme";
import { GradientButton } from "@/components/ui/GradientButton";
import { PlanCard } from "../components";
import {
  getPlansByUserType,
  createSubscription,
  isFreePlan,
  PlanWithLimits,
} from "../services";
import { useAuthStore } from "@/store/authStore";
import { usePayPalSubscription } from "@/features/payments/hooks";

export default function PlanSelectionScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const {
    isProcessing: isPayPalProcessing,
    error: paypalError,
    initiateSubscription: initiatePayPalSubscription,
    clearError: clearPayPalError,
  } = usePayPalSubscription();

  const [plans, setPlans] = useState<PlanWithLimits[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreatingSubscription, setIsCreatingSubscription] = useState(false);

  useEffect(() => {
    loadPlans();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadPlans = async () => {
    if (!user) {
      Alert.alert("Error", "No se pudo obtener información del usuario");
      router.replace("/(auth)/login");
      return;
    }

    try {
      setIsLoading(true);
      const userPlans = await getPlansByUserType(user.roleId);
      setPlans(userPlans);

      // Pre-seleccionar el plan gratuito si existe
      const freePlan = userPlans.find((p) => p.price === 0);
      if (freePlan) {
        setSelectedPlanId(freePlan.id);
      }
    } catch (error) {
      console.error("Error cargando planes:", error);
      Alert.alert(
        "Error",
        "No se pudieron cargar los planes disponibles. Intenta nuevamente.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectPlan = (planId: number) => {
    setSelectedPlanId(planId);
  };

  const handleConfirmPlan = async () => {
    if (!selectedPlanId || !user) {
      Alert.alert("Error", "Por favor selecciona un plan");
      return;
    }

    const selectedPlan = plans.find((p) => p.id === selectedPlanId);
    if (!selectedPlan) {
      Alert.alert("Error", "Plan no encontrado");
      return;
    }

    // Limpiar error previo de PayPal
    clearPayPalError();

    // Verificar si es plan gratuito
    const isFree = isFreePlan(selectedPlan.name) || selectedPlan.price === 0;

    if (isFree) {
      // Plan gratuito: crear suscripción directamente sin PayPal
      try {
        setIsCreatingSubscription(true);
        await createSubscription(user.id, selectedPlanId);

        Alert.alert(
          "¡Bienvenido! 🎉",
          `Has activado el plan ${selectedPlan.name}. ¡Disfruta de ReTico!`,
          [
            {
              text: "Comenzar",
              onPress: () => {
                // Redirigir según el rol del usuario
                if (user.roleId === 2 || user.roleId === 3) {
                  router.replace("/(app)/(admin-tabs)/dashboard");
                } else {
                  router.replace("/(app)/(player-tabs)/home");
                }
              },
            },
          ],
        );
      } catch (error) {
        console.error("Error creando suscripción gratuita:", error);
        Alert.alert(
          "Error",
          "No se pudo activar el plan. Por favor intenta nuevamente.",
        );
      } finally {
        setIsCreatingSubscription(false);
      }
    } else {
      // Plan de paga: iniciar flujo de PayPal
      Alert.alert(
        "Confirmar pago",
        `Serás redirigido a PayPal para completar el pago de ₡${selectedPlan.price.toLocaleString("es-CR")} por el plan ${selectedPlan.name}.`,
        [
          {
            text: "Cancelar",
            style: "cancel",
          },
          {
            text: "Continuar",
            onPress: async () => {
              try {
                await initiatePayPalSubscription(
                  selectedPlan.id,
                  selectedPlan.name,
                  selectedPlan.price,
                );
              } catch (error) {
                console.error("Error iniciando PayPal:", error);
                // El hook ya maneja el error, solo hacer log
              }
            },
          },
        ],
      );
    }
  };

  const getPlanFeatures = (plan: PlanWithLimits): string[] => {
    const features: string[] = [];

    // Parsear la descripción si existe (separada por ". ")
    if (plan.description) {
      const descriptionFeatures = plan.description
        .split(". ")
        .map((f) => f.trim())
        .filter((f) => f.length > 0)
        .map((f) => (f.endsWith(".") ? f : f + "."));
      features.push(...descriptionFeatures);
    }

    return features.length > 0
      ? features
      : ["Acceso a funciones básicas de la app"];
  };

  // Mostrar errores de PayPal
  useEffect(() => {
    if (paypalError) {
      Alert.alert("Error en el pago", paypalError, [
        {
          text: "OK",
          onPress: clearPayPalError,
        },
      ]);
    }
  }, [paypalError, clearPayPalError]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="***REMOVED***6366f1" />
        <Text style={styles.loadingText}>Cargando planes disponibles...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Selecciona tu plan</Text>
          <Text style={styles.subtitle}>
            {user?.roleId === 1
              ? "Elige el plan que mejor se adapte a tu estilo de juego"
              : "Elige el plan que mejor se adapte a tu negocio"}
          </Text>
        </View>

        {/* Plans List */}
        <View style={styles.plansContainer}>
          {plans.map((plan, index) => {
            // Marcar como recomendado el plan del medio o el más popular
            const isRecommended =
              index === Math.floor(plans.length / 2) ||
              plan.name.toLowerCase().includes("pro");

            return (
              <PlanCard
                key={plan.id}
                planName={plan.name}
                description={plan.description || undefined}
                price={plan.price}
                planType={plan.type}
                features={getPlanFeatures(plan)}
                isSelected={selectedPlanId === plan.id}
                isRecommended={isRecommended}
                onSelect={() => handleSelectPlan(plan.id)}
                variant={user?.roleId === 2 ? "admin" : "player"}
              />
            );
          })}
        </View>

        {/* Info Text */}
        <Text style={styles.infoText}>
          Puedes cambiar tu plan en cualquier momento desde la configuración de
          tu perfil.
        </Text>
      </ScrollView>

      {/* Footer with Confirm Button */}
      <View style={styles.footer}>
        <GradientButton
          size="lg"
          onPress={handleConfirmPlan}
          disabled={
            !selectedPlanId || isCreatingSubscription || isPayPalProcessing
          }
        >
          {isCreatingSubscription || isPayPalProcessing
            ? "Procesando..."
            : "Continuar con este plan"}
        </GradientButton>
      </View>
    </View>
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
    backgroundColor: colors.light.background.primary,
  },
  loadingText: {
    marginTop: spacing[4],
    fontSize: 16,
    color: colors.light.text.secondary,
  },
  scrollContent: {
    paddingHorizontal: spacing.screen.horizontal,
    paddingTop: spacing[4],
    paddingBottom: spacing[4],
  },
  header: {
    marginBottom: spacing[6],
  },
  title: {
    fontSize: 32,
    fontWeight: "800",
    color: colors.light.text.primary,
    marginBottom: spacing[2],
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: colors.light.text.secondary,
    textAlign: "center",
    lineHeight: 24,
  },
  plansContainer: {
    marginBottom: spacing[4],
  },
  infoText: {
    fontSize: 14,
    color: colors.light.text.tertiary,
    textAlign: "center",
    lineHeight: 20,
    fontStyle: "italic",
  },
  footer: {
    paddingHorizontal: spacing.screen.horizontal,
    paddingVertical: spacing[4],
    borderTopWidth: 1,
    borderTopColor: colors.light.border.light,
    backgroundColor: colors.light.background.primary,
  },
});
