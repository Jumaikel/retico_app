/**
 * ChallengeContextCard
 * Card que muestra el contexto del reto/postulación al inicio de una conversación
 *
 * Se muestra como primer elemento del chat para dar contexto sobre
 * de qué reto proviene la conversación.
 */

import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { colors, spacing, typography } from "@/styles/theme";
import { formatDateShort } from "@/utils/dateHelpers";

interface ChallengeContextCardProps {
  /** ID del reto */
  challengeId: number;
  /** Nombre de la cancha */
  courtName?: string | null;
  /** Fecha del reto */
  date?: string | null;
  /** Nombre del deporte */
  sportName?: string | null;
  /** Estado de la postulación */
  applicationStatus?: string | null;
  /** Si el usuario actual es el organizador */
  isOrganizer?: boolean;
}

export function ChallengeContextCard({
  challengeId,
  courtName,
  date,
  sportName,
  applicationStatus,
  isOrganizer = false,
}: ChallengeContextCardProps) {
  const router = useRouter();

  const handlePress = () => {
    router.push(`/(app)/(player-tabs)/proposals/${challengeId}`);
  };

  const getStatusBadge = () => {
    if (!applicationStatus) return null;

    const statusConfig: Record<string, { color: string; label: string }> = {
      PENDING: { color: colors.semantic.warning.dark, label: "Pendiente" },
      ACCEPTED: { color: colors.semantic.success.dark, label: "Aceptada" },
      REJECTED: { color: colors.semantic.error.dark, label: "Rechazada" },
      CANCELLED: { color: colors.light.text.tertiary, label: "Cancelada" },
    };

    const config = statusConfig[applicationStatus] || {
      color: colors.light.text.secondary,
      label: applicationStatus,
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

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      <View style={styles.iconContainer}>
        <Ionicons
          name="trophy-outline"
          size={24}
          color={colors.brand.primary}
        />
      </View>

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>
            {isOrganizer ? "Tu reto" : "Postulación a reto"}
          </Text>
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

        {sportName && (
          <View style={styles.row}>
            <Ionicons
              name="fitness-outline"
              size={14}
              color={colors.light.text.secondary}
            />
            <Text style={styles.detail}>{sportName}</Text>
          </View>
        )}

        <View style={styles.linkRow}>
          <Text style={styles.linkText}>Ver detalles del reto</Text>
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
    flexDirection: "row",
    backgroundColor: colors.brand.primaryLight,
    borderRadius: spacing.radius.lg,
    padding: spacing[4],
    marginHorizontal: spacing[4],
    marginVertical: spacing[3],
    borderWidth: 1,
    borderColor: colors.brand.primary + "20",
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.light.background.primary,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing[3],
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing[2],
  },
  title: {
    ...typography.variants.label,
    color: colors.light.text.primary,
    fontWeight: "600",
  },
  statusBadge: {
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1],
    borderRadius: spacing.radius.sm,
  },
  statusText: {
    ...typography.variants.caption,
    fontWeight: "600",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
    marginBottom: spacing[1],
  },
  detail: {
    ...typography.variants.bodySmall,
    color: colors.light.text.secondary,
    flex: 1,
  },
  linkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
    marginTop: spacing[2],
  },
  linkText: {
    ...typography.variants.caption,
    color: colors.brand.primary,
    fontWeight: "600",
  },
});
