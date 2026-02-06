/**
 * PaymentHistoryList Component
 * Lista del historial de pagos
 */

import React from "react";
import { View, Text, StyleSheet, FlatList } from "react-native";
import { CreditCard, CheckCircle2, Clock, XCircle } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import type { Payment } from "../services";

interface PaymentHistoryListProps {
  payments: Payment[];
  isLoading?: boolean;
  style?: any;
}

const METHOD_LABELS = {
  PAYPAL: "PayPal",
  TARJETA: "Tarjeta",
  TRANSFERENCIA: "Transferencia",
};

const STATUS_CONFIG = {
  COMPLETADO: {
    label: "Completado",
    color: colors.semantic.success.main,
    icon: CheckCircle2,
  },
  PENDIENTE: {
    label: "Pendiente",
    color: colors.semantic.warning.main,
    icon: Clock,
  },
  RECHAZADO: {
    label: "Rechazado",
    color: colors.semantic.error.main,
    icon: XCircle,
  },
  EN_PROCESO: {
    label: "En proceso",
    color: colors.semantic.info.main,
    icon: Clock,
  },
};

export function PaymentHistoryList({
  payments,
  isLoading,
  style,
}: PaymentHistoryListProps) {
  if (isLoading) {
    return (
      <View style={[styles.container, style]}>
        <Text style={styles.emptyText}>Cargando historial...</Text>
      </View>
    );
  }

  if (payments.length === 0) {
    return (
      <View style={[styles.container, styles.emptyContainer, style]}>
        <CreditCard size={48} color={colors.light.text.tertiary} />
        <Text style={styles.emptyTitle}>Sin pagos registrados</Text>
        <Text style={styles.emptyText}>
          Tu historial de pagos aparecerá aquí
        </Text>
      </View>
    );
  }

  const renderPaymentItem = ({ item }: { item: Payment }) => {
    const config = STATUS_CONFIG[item.estado];
    const StatusIcon = config.icon;

    const formatDate = (dateString: string) => {
      return new Date(dateString).toLocaleDateString("es-ES", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    };

    return (
      <View style={styles.paymentItem}>
        <View style={styles.paymentIcon}>
          <CreditCard size={24} color={colors.brand.primary} />
        </View>

        <View style={styles.paymentContent}>
          <View style={styles.paymentHeader}>
            <Text style={styles.paymentMethod}>
              {METHOD_LABELS[item.metodo]}
            </Text>
            <Text style={styles.paymentAmount}>${item.monto.toFixed(2)}</Text>
          </View>

          <View style={styles.paymentFooter}>
            <Text style={styles.paymentDate}>
              {formatDate(item.fechaCreacion)}
            </Text>
            <View style={styles.statusBadge}>
              <StatusIcon size={12} color={config.color} />
              <Text style={[styles.statusText, { color: config.color }]}>
                {config.label}
              </Text>
            </View>
          </View>

          {item.referenciaExterna && (
            <Text style={styles.paymentReference}>
              Ref: {item.referenciaExterna}
            </Text>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, style]}>
      <Text style={styles.title}>Historial de pagos</Text>
      <FlatList
        data={payments}
        renderItem={renderPaymentItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        scrollEnabled={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.light.surface.primary,
    borderRadius: spacing.radius.lg,
    padding: spacing[4],
    borderWidth: 1,
    borderColor: colors.light.border.light,
  },
  emptyContainer: {
    alignItems: "center",
    paddingVertical: spacing[6],
    gap: spacing[2],
  },
  emptyTitle: {
    ...typography.variants.h4,
    color: colors.light.text.primary,
  },
  emptyText: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    textAlign: "center",
  },
  title: {
    ...typography.variants.h4,
    color: colors.light.text.primary,
    marginBottom: spacing[3],
  },
  list: {
    gap: spacing[2],
  },
  paymentItem: {
    flexDirection: "row",
    padding: spacing[3],
    backgroundColor: colors.light.background.primary,
    borderRadius: spacing.radius.md,
    borderWidth: 1,
    borderColor: colors.light.border.light,
    gap: spacing[3],
  },
  paymentIcon: {
    width: 40,
    height: 40,
    borderRadius: spacing.radius.md,
    backgroundColor: colors.brand.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },
  paymentContent: {
    flex: 1,
    gap: spacing[1],
  },
  paymentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  paymentMethod: {
    ...typography.variants.body,
    color: colors.light.text.primary,
    fontWeight: "600",
  },
  paymentAmount: {
    ...typography.variants.h4,
    color: colors.light.text.primary,
  },
  paymentFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  paymentDate: {
    ...typography.variants.caption,
    color: colors.light.text.secondary,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
  },
  statusText: {
    ...typography.variants.caption,
    fontWeight: "500",
  },
  paymentReference: {
    ...typography.variants.caption,
    color: colors.light.text.tertiary,
    fontFamily: "monospace",
  },
});
