/**
 * ChangePlanModal Component
 * Modal para cambiar plan de suscripción
 */

import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { X, CheckCircle2, TrendingUp, TrendingDown } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { useQuery } from "@tanstack/react-query";
import { getPlansByUserType } from "@/features/plans/services";
import { useAuthStore } from "@/store/authStore";

interface ChangePlanModalProps {
  visible: boolean;
  currentPlanId: number;
  currentPlanPrice: number;
  onClose: () => void;
  onSelectPlan: (planId: number) => void;
  isChanging?: boolean;
}

export function ChangePlanModal({
  visible,
  currentPlanId,
  currentPlanPrice,
  onClose,
  onSelectPlan,
  isChanging,
}: ChangePlanModalProps) {
  const { user } = useAuthStore();

  const { data: plans = [], isLoading } = useQuery({
    queryKey: ["plans", user?.roleId],
    queryFn: () => getPlansByUserType(user?.roleId || 2),
    enabled: visible && !!user?.roleId,
  });

  const availablePlans = plans.filter((p) => p.id !== currentPlanId);

  const renderPlanCard = (plan: any) => {
    const isUpgrade = plan.price > currentPlanPrice;
    const isDowngrade = plan.price < currentPlanPrice;

    return (
      <Pressable
        key={plan.id}
        style={styles.planCard}
        onPress={() => onSelectPlan(plan.id)}
        disabled={isChanging}
      >
        <View style={styles.planHeader}>
          <Text style={styles.planName}>{plan.name}</Text>
          {isUpgrade && (
            <View style={styles.changeBadge}>
              <TrendingUp size={14} color={colors.semantic.success.main} />
              <Text
                style={[
                  styles.changeBadgeText,
                  { color: colors.semantic.success.main },
                ]}
              >
                Upgrade
              </Text>
            </View>
          )}
          {isDowngrade && (
            <View style={styles.changeBadge}>
              <TrendingDown size={14} color={colors.semantic.info.main} />
              <Text
                style={[
                  styles.changeBadgeText,
                  { color: colors.semantic.info.main },
                ]}
              >
                Downgrade
              </Text>
            </View>
          )}
        </View>

        <Text style={styles.planPrice}>
          ${plan.price.toFixed(2)}
          <Text style={styles.planPeriod}>
            /{plan.type === "MENSUAL" ? "mes" : "año"}
          </Text>
        </Text>

        {plan.description && (
          <Text style={styles.planDescription}>{plan.description}</Text>
        )}

        {plan.limits && (
          <View style={styles.featuresContainer}>
            {plan.limits.maxCourts > 0 && (
              <View style={styles.featureRow}>
                <CheckCircle2 size={16} color={colors.semantic.success.main} />
                <Text style={styles.featureText}>
                  {plan.limits.maxCourts} canchas
                </Text>
              </View>
            )}
            {plan.limits.maxImages > 0 && (
              <View style={styles.featureRow}>
                <CheckCircle2 size={16} color={colors.semantic.success.main} />
                <Text style={styles.featureText}>
                  {plan.limits.maxImages} imágenes por cancha
                </Text>
              </View>
            )}
            {plan.limits.maxBookingsMonth > 0 && (
              <View style={styles.featureRow}>
                <CheckCircle2 size={16} color={colors.semantic.success.main} />
                <Text style={styles.featureText}>
                  {plan.limits.maxBookingsMonth} reservas/mes
                </Text>
              </View>
            )}
          </View>
        )}

        <Pressable
          style={styles.selectButton}
          onPress={() => onSelectPlan(plan.id)}
          disabled={isChanging}
        >
          {isChanging ? (
            <ActivityIndicator color={colors.light.surface.primary} />
          ) : (
            <Text style={styles.selectButtonText}>Seleccionar</Text>
          )}
        </Pressable>
      </Pressable>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Cambiar plan</Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <X size={24} color={colors.light.text.primary} />
            </Pressable>
          </View>

          {/* Content */}
          <ScrollView
            style={styles.content}
            contentContainerStyle={styles.contentContainer}
            showsVerticalScrollIndicator={false}
          >
            {isLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.brand.primary} />
              </View>
            ) : availablePlans.length === 0 ? (
              <Text style={styles.emptyText}>
                No hay otros planes disponibles
              </Text>
            ) : (
              availablePlans.map(renderPlanCard)
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContainer: {
    backgroundColor: colors.light.surface.primary,
    borderTopLeftRadius: spacing.radius.lg,
    borderTopRightRadius: spacing.radius.lg,
    minHeight: "50%",
    maxHeight: "85%",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: spacing[4],
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
  },
  title: {
    ...typography.variants.h3,
    color: colors.light.text.primary,
  },
  content: {
    maxHeight: 500,
  },
  contentContainer: {
    padding: spacing[4],
    gap: spacing[3],
  },
  loadingContainer: {
    paddingVertical: spacing[8],
    alignItems: "center",
  },
  emptyText: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    textAlign: "center",
    paddingVertical: spacing[6],
  },
  planCard: {
    backgroundColor: colors.light.background.primary,
    borderRadius: spacing.radius.lg,
    padding: spacing[4],
    gap: spacing[3],
    borderWidth: 1,
    borderColor: colors.light.border.medium,
  },
  planHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  planName: {
    ...typography.variants.h4,
    color: colors.light.text.primary,
  },
  changeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1],
    backgroundColor: colors.light.background.secondary,
    borderRadius: spacing.radius.sm,
  },
  changeBadgeText: {
    ...typography.variants.caption,
    fontWeight: "600",
  },
  planPrice: {
    ...typography.variants.h2,
    color: colors.brand.primary,
  },
  planPeriod: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
  },
  planDescription: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
  },
  featuresContainer: {
    gap: spacing[2],
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  featureText: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
  },
  selectButton: {
    backgroundColor: colors.brand.primary,
    paddingVertical: spacing[3],
    borderRadius: spacing.radius.md,
    alignItems: "center",
    marginTop: spacing[2],
  },
  selectButtonText: {
    ...typography.variants.body,
    color: colors.light.surface.primary,
    fontWeight: "600",
  },
});
