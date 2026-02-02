/**
 * ReservationContextCard
 * Card que muestra el contexto de la reserva al inicio de una conversación
 *
 * Se muestra como primer elemento del chat para dar contexto sobre
 * de qué reserva proviene la conversación.
 */

import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { colors, spacing, typography } from "@/styles/theme";
import { formatDateShort } from "@/utils/dateHelpers";

interface ReservationContextCardProps {
  /** ID de la reserva */
  reservationId: number;
  /** Nombre de la cancha */
  courtName?: string | null;
  /** Fecha de la reserva */
  date?: string | null;
  /** Hora de inicio */
  startTime?: string | null;
  /** Hora de fin */
  endTime?: string | null;
  /** Nombre del deporte */
  sportName?: string | null;
  /** Estado de la reserva */
  reservationStatus?: string | null;
  /** Contexto del usuario (admin o player) */
  context?: "admin" | "player";
}

export function ReservationContextCard({
  reservationId,
  courtName,
  date,
  startTime,
  endTime,
  sportName,
  reservationStatus,
  context = "player",
}: ReservationContextCardProps) {
  const router = useRouter();

  const handlePress = () => {
    // Navegar a los detalles de la reserva (ruta unificada)
    router.push(`/(app)/reservations/${reservationId}`);
  };

  const getStatusBadge = () => {
    if (!reservationStatus) return null;

    const statusConfig: Record<string, { color: string; label: string }> = {
      PENDIENTE: { color: colors.semantic.warning.dark, label: "Pendiente" },
      ACEPTADA: { color: colors.semantic.success.dark, label: "Aceptada" },
      RECHAZADA: { color: colors.semantic.error.dark, label: "Rechazada" },
      CANCELADA: { color: colors.light.text.tertiary, label: "Cancelada" },
      PAGADA: { color: colors.brand.primary, label: "Pagada" },
    };

    const config = statusConfig[reservationStatus] || {
      color: colors.light.text.secondary,
      label: reservationStatus,
    };

    return (
      <View
        style={[styles.statusBadge, { backgroundColor: `${config.color}15` }]}
      >
        <Text style={[styles.statusText, { color: config.color }]}>
          {config.label}
        </Text>
      </View>
    );
  };

  const formatTime = (time: string) => {
    if (!time) return "";
    // Formato: "HH:MM:SS" -> "HH:MM"
    return time.substring(0, 5);
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      <View style={styles.iconContainer}>
        <Ionicons
          name="calendar-outline"
          size={24}
          color={colors.brand.primary}
        />
      </View>

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Reserva</Text>
          {getStatusBadge()}
        </View>

        {courtName && (
          <View style={styles.row}>
            <Ionicons
              name="location-outline"
              size={14}
              color={colors.light.text.secondary}
            />
            <Text style={styles.detail} numberOfLines={1}>
              {courtName}
            </Text>
          </View>
        )}

        {date && (
          <View style={styles.row}>
            <Ionicons
              name="calendar-outline"
              size={14}
              color={colors.light.text.secondary}
            />
            <Text style={styles.detail}>{formatDateShort(date)}</Text>
          </View>
        )}

        {startTime && endTime && (
          <View style={styles.row}>
            <Ionicons
              name="time-outline"
              size={14}
              color={colors.light.text.secondary}
            />
            <Text style={styles.detail}>
              {formatTime(startTime)} - {formatTime(endTime)}
            </Text>
          </View>
        )}

        {sportName && (
          <View style={styles.row}>
            <Ionicons
              name="basketball-outline"
              size={14}
              color={colors.light.text.secondary}
            />
            <Text style={styles.detail}>{sportName}</Text>
          </View>
        )}

        <View style={styles.footer}>
          <Text style={styles.footerText}>Ver detalles</Text>
          <Ionicons
            name="chevron-forward"
            size={14}
            color={colors.brand.primary}
          />
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: spacing[4],
    marginTop: spacing[4],
    marginBottom: spacing[2],
    backgroundColor: colors.light.surface.primary,
    borderRadius: spacing.radius.lg,
    borderWidth: 1,
    borderColor: colors.light.border.light,
    flexDirection: "row",
    padding: spacing[4],
    gap: spacing[3],
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: spacing.radius.md,
    backgroundColor: `${colors.brand.primary}15`,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
    gap: spacing[2],
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold as any,
    color: colors.light.text.primary,
  },
  statusBadge: {
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1],
    borderRadius: spacing.radius.sm,
  },
  statusText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.medium as any,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  detail: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
    flex: 1,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
    marginTop: spacing[1],
  },
  footerText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium as any,
    color: colors.brand.primary,
  },
});
