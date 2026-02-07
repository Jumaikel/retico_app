/**
 * Banner para mostrar cuando el usuario tiene una suscripción PENDIENTE_PAGO
 * Permite navegar directamente a completar el pago
 */

import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing } from "@/styles/theme";

interface PendingPaymentBannerProps {
  subscription: {
    subscription: {
      status: string;
    };
    plan: {
      id: number;
      name: string;
      price: number;
    };
  };
}

export function PendingPaymentBanner({
  subscription,
}: PendingPaymentBannerProps) {
  const router = useRouter();

  if (subscription.subscription.status !== "PENDIENTE_PAGO") {
    return null;
  }

  const handleCompletePago = () => {
    // Navegar a la pantalla de método de pago para completar el pago
    router.push(
      `/payment-method?planId=${subscription.plan.id}&planName=${encodeURIComponent(subscription.plan.name)}&price=${subscription.plan.price}`,
    );
  };

  const handleViewDetails = () => {
    router.push("/(app)/subscription");
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Ionicons
            name="alert-circle"
            size={28}
            color={colors.light.status.warning}
          />
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.title}>Pago pendiente</Text>
          <Text style={styles.description}>
            Tienes un pago pendiente para el plan &quot;
            {subscription.plan.name}&quot;. Completa el pago para activar tu
            suscripción.
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={handleViewDetails}
          activeOpacity={0.7}
        >
          <Text style={styles.secondaryButtonText}>Ver detalles</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={handleCompletePago}
          activeOpacity={0.7}
        >
          <Text style={styles.primaryButtonText}>Completar pago</Text>
          <Ionicons
            name="chevron-forward"
            size={18}
            color={colors.light.background.primary}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.light.status.warning + "15",
    borderRadius: 16,
    padding: spacing[4],
    marginHorizontal: spacing.screen.horizontal,
    marginVertical: spacing[3],
    borderWidth: 1,
    borderColor: colors.light.status.warning + "40",
  },
  content: {
    flexDirection: "row",
    marginBottom: spacing[3],
  },
  iconContainer: {
    marginRight: spacing[3],
    paddingTop: 2,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.light.text.primary,
    marginBottom: spacing[1],
  },
  description: {
    fontSize: 14,
    color: colors.light.text.secondary,
    lineHeight: 20,
  },
  actions: {
    flexDirection: "row",
    gap: spacing[2],
  },
  primaryButton: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: colors.brand.primary,
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[1],
  },
  primaryButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.light.background.primary,
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.light.border.medium,
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.light.text.primary,
  },
});
