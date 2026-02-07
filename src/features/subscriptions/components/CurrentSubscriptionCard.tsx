/**
 * CurrentSubscriptionCard Component
 * Tarjeta que muestra la suscripción activa del usuario
 */

import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { Calendar, AlertCircle, CheckCircle2 } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import type { Subscription } from "../services";

interface CurrentSubscriptionCardProps {
  subscription: Subscription | null;
  isLoading?: boolean;
  onChangePlan?: () => void;
  onCancel?: () => void;
  onReactivate?: () => void;
  style?: any;
}

const STATUS_CONFIG = {
  ACTIVA: {
    label: "Activa",
    color: colors.semantic.success.main,
    icon: CheckCircle2,
  },
  PENDIENTE_PAGO: {
    label: "Pendiente de pago",
    color: colors.semantic.warning.main,
    icon: AlertCircle,
  },
  CANCELADA: {
    label: "Cancelada",
    color: colors.semantic.error.main,
    icon: AlertCircle,
  },
  EXPIRADA: {
    label: "Expirada",
    color: colors.light.text.tertiary,
    icon: AlertCircle,
  },
  EN_GRACIA: {
    label: "Período de gracia",
    color: colors.semantic.warning.main,
    icon: AlertCircle,
  },
  SUSPENDIDA: {
    label: "Suspendida",
    color: colors.semantic.error.main,
    icon: AlertCircle,
  },
};

export function CurrentSubscriptionCard({
  subscription,
  isLoading,
  onChangePlan,
  onCancel,
  onReactivate,
  style,
}: CurrentSubscriptionCardProps) {
  if (isLoading) {
    return (
      <View style={[styles.container, style]}>
        <Text style={styles.loadingText}>Cargando suscripción...</Text>
      </View>
    );
  }

  if (!subscription) {
    return (
      <View style={[styles.container, styles.noSubscriptionContainer, style]}>
        <AlertCircle size={48} color={colors.light.text.tertiary} />
        <Text style={styles.noSubscriptionTitle}>Sin suscripción activa</Text>
        <Text style={styles.noSubscriptionText}>
          Selecciona un plan para comenzar a disfrutar de todos los beneficios
        </Text>
      </View>
    );
  }

  const config = STATUS_CONFIG[subscription.estado];
  const StatusIcon = config.icon;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("es-ES", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const daysRemaining = subscription.fechaFin
    ? Math.ceil(
        (new Date(subscription.fechaFin).getTime() - new Date().getTime()) /
          (1000 * 60 * 60 * 24),
      )
    : null;

  return (
    <View style={[styles.container, style]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.planName}>{subscription.plan?.nombre}</Text>
          <View style={styles.statusBadge}>
            <StatusIcon size={14} color={config.color} />
            <Text style={[styles.statusText, { color: config.color }]}>
              {config.label}
            </Text>
          </View>
        </View>
        <Text style={styles.price}>
          ${subscription.plan?.precio.toFixed(2)}
          <Text style={styles.pricePeriod}>
            /{subscription.plan?.tipo === "MENSUAL" ? "mes" : "año"}
          </Text>
        </Text>
      </View>

      {/* Description */}
      {subscription.plan?.descripcion && (
        <Text style={styles.description}>{subscription.plan.descripcion}</Text>
      )}

      {/* Dates */}
      <View style={styles.datesContainer}>
        <View style={styles.dateRow}>
          <Calendar size={16} color={colors.light.text.secondary} />
          <Text style={styles.dateLabel}>Inicio:</Text>
          <Text style={styles.dateValue}>
            {formatDate(subscription.fechaInicio)}
          </Text>
        </View>
        {subscription.fechaFin && (
          <View style={styles.dateRow}>
            <Calendar size={16} color={colors.light.text.secondary} />
            <Text style={styles.dateLabel}>Vence:</Text>
            <Text style={styles.dateValue}>
              {formatDate(subscription.fechaFin)}
            </Text>
            {daysRemaining !== null && daysRemaining > 0 && (
              <Text style={styles.daysRemaining}>
                ({daysRemaining} día{daysRemaining !== 1 ? "s" : ""})
              </Text>
            )}
          </View>
        )}
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        {subscription.estado === "ACTIVA" && (
          <>
            {onChangePlan && (
              <Pressable style={styles.actionButton} onPress={onChangePlan}>
                <Text style={styles.actionButtonText}>Cambiar plan</Text>
              </Pressable>
            )}
            {onCancel && (
              <Pressable
                style={[styles.actionButton, styles.actionButtonDanger]}
                onPress={onCancel}
              >
                <Text
                  style={[
                    styles.actionButtonText,
                    styles.actionButtonDangerText,
                  ]}
                >
                  Cancelar
                </Text>
              </Pressable>
            )}
          </>
        )}
        {subscription.estado === "CANCELADA" && onReactivate && (
          <Pressable
            style={[styles.actionButton, styles.actionButtonPrimary]}
            onPress={onReactivate}
          >
            <Text
              style={[styles.actionButtonText, styles.actionButtonPrimaryText]}
            >
              Reactivar suscripción
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.light.surface.primary,
    borderRadius: spacing.radius.lg,
    padding: spacing[4],
    gap: spacing[3],
    borderWidth: 1,
    borderColor: colors.light.border.light,
  },
  loadingText: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    textAlign: "center",
    paddingVertical: spacing[6],
  },
  noSubscriptionContainer: {
    alignItems: "center",
    paddingVertical: spacing[6],
  },
  noSubscriptionTitle: {
    ...typography.variants.h3,
    color: colors.light.text.primary,
    marginTop: spacing[3],
  },
  noSubscriptionText: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    textAlign: "center",
    marginTop: spacing[2],
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  headerLeft: {
    flex: 1,
    gap: spacing[2],
  },
  planName: {
    ...typography.variants.h3,
    color: colors.light.text.primary,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
    alignSelf: "flex-start",
  },
  statusText: {
    ...typography.variants.caption,
    fontWeight: "600",
  },
  price: {
    ...typography.variants.h2,
    color: colors.brand.primary,
  },
  pricePeriod: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
  },
  description: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
  },
  datesContainer: {
    gap: spacing[2],
    paddingTop: spacing[2],
    borderTopWidth: 1,
    borderTopColor: colors.light.border.light,
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  dateLabel: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
  },
  dateValue: {
    ...typography.variants.body,
    color: colors.light.text.primary,
    fontWeight: "500",
  },
  daysRemaining: {
    ...typography.variants.caption,
    color: colors.light.text.tertiary,
  },
  actions: {
    flexDirection: "row",
    gap: spacing[2],
    marginTop: spacing[2],
  },
  actionButton: {
    flex: 1,
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[3],
    borderRadius: spacing.radius.md,
    backgroundColor: colors.light.background.secondary,
    borderWidth: 1,
    borderColor: colors.light.border.medium,
    alignItems: "center",
  },
  actionButtonText: {
    ...typography.variants.body,
    color: colors.light.text.primary,
    fontWeight: "600",
  },
  actionButtonDanger: {
    borderColor: colors.semantic.error.main,
    backgroundColor: colors.semantic.error.light,
  },
  actionButtonDangerText: {
    color: colors.semantic.error.main,
  },
  actionButtonPrimary: {
    backgroundColor: colors.brand.primary,
    borderColor: colors.brand.primary,
  },
  actionButtonPrimaryText: {
    color: colors.light.surface.primary,
  },
});
