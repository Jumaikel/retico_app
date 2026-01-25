/**
 * ChallengeCard Component
 * Tarjeta de reto para el feed - Versión mejorada
 *
 * Mejoras implementadas:
 * - Eliminado contador "0/2 jugadores" (gestión manual)
 * - Agregado mensaje/descripción del reto
 * - Mejorado call-to-action para motivar interacción
 * - Diferenciación visual según rol (organizador/postulante)
 */

import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { colors, spacing, typography, shadows } from "@/styles/theme";
import type { ChallengeFeedItemVM } from "../shared/types";
import { ChallengeStatus } from "@/types/enums/ChallengeStatus";
import { ChallengeStatusLabels } from "../shared/types";

interface ChallengeCardProps {
  challenge: ChallengeFeedItemVM;
  onPress: () => void;
  onApplyPress?: () => void;
  showApplyButton?: boolean;
  isCurrentUserOrganizer?: boolean;
}

const statusVariants: Record<
  ChallengeStatus,
  "success" | "warning" | "info" | "error" | "neutral"
> = {
  [ChallengeStatus.OPEN]: "success",
  [ChallengeStatus.FULL]: "warning",
  [ChallengeStatus.CONFIRMED]: "info",
  [ChallengeStatus.CANCELLED]: "error",
};

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const options: Intl.DateTimeFormatOptions = {
    weekday: "short",
    day: "numeric",
    month: "short",
  };
  return date.toLocaleDateString("es-CR", options);
}

function formatTime(time: string): string {
  return time.substring(0, 5);
}

export function ChallengeCard({
  challenge,
  onPress,
  onApplyPress,
  showApplyButton = true,
  isCurrentUserOrganizer = false,
}: ChallengeCardProps) {
  const isExpired = challenge.isExpired;
  const isExpiringSoon = challenge.isExpiringSoon;
  const hasApplied = challenge.hasApplied;

  const canApply =
    !isExpired &&
    !isCurrentUserOrganizer &&
    !hasApplied &&
    challenge.status === ChallengeStatus.OPEN;

  // Función para renderizar el CTA según el contexto
  const renderCTA = () => {
    if (isExpired) {
      return (
        <View style={[styles.ctaButton, styles.ctaDisabled]}>
          <Ionicons
            name="time-outline"
            size={14}
            color={colors.light.text.tertiary}
          />
          <Text style={styles.ctaTextSecondary}>Expirado</Text>
        </View>
      );
    }

    if (isCurrentUserOrganizer) {
      return (
        <TouchableOpacity
          style={[styles.ctaButton, styles.ctaOwner]}
          onPress={onPress}
          activeOpacity={0.7}
        >
          <Ionicons
            name="people-outline"
            size={16}
            color={colors.brand.primary}
          />
          <Text style={styles.ctaTextOwner}>Ver postulaciones</Text>
          <Ionicons
            name="chevron-forward"
            size={16}
            color={colors.brand.primary}
          />
        </TouchableOpacity>
      );
    }

    if (hasApplied) {
      return (
        <View style={[styles.ctaButton, styles.ctaApplied]}>
          <Ionicons name="checkmark-circle" size={16} color="***REMOVED***22c55e" />
          <Text style={styles.ctaTextApplied}>Ya te postulaste</Text>
        </View>
      );
    }

    if (challenge.status === ChallengeStatus.FULL) {
      return (
        <View style={[styles.ctaButton, styles.ctaFull]}>
          <Ionicons
            name="people"
            size={14}
            color={colors.semantic.warning.dark}
          />
          <Text style={styles.ctaTextSecondary}>Cupo completo</Text>
        </View>
      );
    }

    if (showApplyButton && canApply && onApplyPress) {
      return (
        <TouchableOpacity
          style={[styles.ctaButton, styles.ctaPrimary]}
          onPress={(e) => {
            e.stopPropagation?.();
            onApplyPress();
          }}
          activeOpacity={0.8}
        >
          <Text style={styles.ctaTextPrimary}>¡Postúlate!</Text>
          <Ionicons
            name="arrow-forward"
            size={16}
            color={colors.light.surface.primary}
          />
        </TouchableOpacity>
      );
    }

    return (
      <View style={[styles.ctaButton, styles.ctaDefault]}>
        <Text style={styles.ctaTextOwner}>Ver detalles</Text>
        <Ionicons
          name="chevron-forward"
          size={16}
          color={colors.brand.primary}
        />
      </View>
    );
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      disabled={isExpired}
    >
      <Card style={[styles.card, isExpired && styles.cardExpired]} elevated>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.sportBadge}>
            <Ionicons
              name="tennisball-outline"
              size={16}
              color={
                isExpired ? colors.light.text.tertiary : colors.brand.primary
              }
            />
            <Text style={[styles.sportText, isExpired && styles.textExpired]}>
              {challenge.sportName}
            </Text>
          </View>
          <View style={styles.headerBadges}>
            {isExpired && (
              <Badge variant="error" size="sm">
                Expirado
              </Badge>
            )}
            {isExpiringSoon && !isExpired && (
              <Badge variant="warning" size="sm">
                Por vencer
              </Badge>
            )}
            <Badge
              variant={isExpired ? "neutral" : statusVariants[challenge.status]}
              size="sm"
            >
              {ChallengeStatusLabels[challenge.status]}
            </Badge>
          </View>
        </View>

        {/* Main Content */}
        <View style={styles.content}>
          {/* Owner Badge - Si es tu reto */}
          {isCurrentUserOrganizer && !isExpired && (
            <View style={styles.ownerBadge}>
              <Ionicons
                name="star"
                size={12}
                color={colors.light.surface.primary}
              />
              <Text style={styles.ownerBadgeText}>Tu reto</Text>
            </View>
          )}

          {/* Date & Time - Destacado */}
          <View style={styles.dateTimeContainer}>
            <Ionicons
              name="calendar"
              size={18}
              color={
                isExpired ? colors.light.text.tertiary : colors.brand.primary
              }
            />
            <View style={styles.dateTimeContent}>
              <Text style={[styles.dateText, isExpired && styles.textExpired]}>
                {formatDate(challenge.date)}
              </Text>
              <Text style={[styles.timeText, isExpired && styles.textExpired]}>
                {formatTime(challenge.startTime)} -{" "}
                {formatTime(challenge.endTime)}
              </Text>
            </View>
          </View>

          {/* Location */}
          <View style={styles.row}>
            <Ionicons
              name="location-outline"
              size={18}
              color={
                isExpired
                  ? colors.light.text.tertiary
                  : colors.light.text.secondary
              }
            />
            <View style={styles.rowContent}>
              <Text
                style={[styles.locationName, isExpired && styles.textExpired]}
                numberOfLines={1}
              >
                {challenge.courtName}
              </Text>
              {challenge.distance !== undefined && (
                <Text style={styles.distanceText}>
                  📍 {challenge.distance.toFixed(1)} km de distancia
                </Text>
              )}
            </View>
          </View>

          {/* Mensaje del reto - Si existe */}
          {challenge.description && (
            <View style={styles.messageContainer}>
              <Text
                style={[styles.messageText, isExpired && styles.textExpired]}
                numberOfLines={2}
              >
                &ldquo;{challenge.description}&rdquo;
              </Text>
            </View>
          )}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          {/* Organizer */}
          <View style={styles.organizer}>
            {challenge.organizerAvatar ? (
              <Image
                source={{ uri: challenge.organizerAvatar }}
                style={[styles.avatar, isExpired && styles.avatarExpired]}
              />
            ) : (
              <View
                style={[
                  styles.avatar,
                  styles.avatarPlaceholder,
                  isExpired && styles.avatarPlaceholderExpired,
                ]}
              >
                <Text style={styles.avatarText}>
                  {challenge.organizerName.charAt(0)}
                </Text>
              </View>
            )}
            <Text
              style={[styles.organizerName, isExpired && styles.textExpired]}
              numberOfLines={1}
            >
              {challenge.organizerName}
            </Text>
          </View>

          {/* CTA contextual */}
          {renderCTA()}
        </View>
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: spacing[4],
    marginVertical: spacing[2],
    padding: spacing[4],
    position: "relative",
    ...shadows.sm,
  },
  cardExpired: {
    opacity: 0.7,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing[3],
  },
  sportBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
  },
  sportText: {
    ...typography.variants.bodySmall,
    fontWeight: "600",
    color: colors.brand.primary,
  },
  headerBadges: {
    flexDirection: "row",
    gap: spacing[2],
  },
  content: {
    marginBottom: spacing[3],
  },

  // Owner Badge
  ownerBadge: {
    position: "absolute",
    top: -spacing[4] - 8,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
    backgroundColor: colors.brand.primary,
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1],
    borderRadius: 12,
  },
  ownerBadgeText: {
    ...typography.variants.labelSmall,
    color: colors.light.surface.primary,
    fontWeight: "600",
  },

  // Date & Time - Mejorado
  dateTimeContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.brand.primaryLight,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: spacing[2],
    marginBottom: spacing[3],
    gap: spacing[2],
  },
  dateTimeContent: {
    flex: 1,
  },
  dateText: {
    ...typography.variants.body,
    fontWeight: "700",
    color: colors.brand.primary,
  },
  timeText: {
    ...typography.variants.bodySmall,
    color: colors.brand.primary,
    opacity: 0.8,
  },

  // Location
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: spacing[2],
    gap: spacing[2],
  },
  rowContent: {
    flex: 1,
  },
  locationName: {
    ...typography.variants.body,
    fontWeight: "500",
    color: colors.light.text.primary,
  },
  distanceText: {
    ...typography.variants.bodySmall,
    color: colors.light.text.secondary,
    marginTop: 2,
  },

  // Message
  messageContainer: {
    backgroundColor: colors.light.background.secondary,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: spacing[2],
    marginTop: spacing[2],
    borderLeftWidth: 3,
    borderLeftColor: colors.brand.primary,
  },
  messageText: {
    ...typography.variants.bodySmall,
    color: colors.light.text.secondary,
    fontStyle: "italic",
  },

  // Footer
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: spacing[3],
    borderTopWidth: 1,
    borderTopColor: colors.light.border.light,
  },
  organizer: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: spacing[2],
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: spacing[2],
  },
  avatarExpired: {
    opacity: 0.5,
  },
  avatarPlaceholder: {
    backgroundColor: colors.brand.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarPlaceholderExpired: {
    backgroundColor: colors.light.text.tertiary,
  },
  avatarText: {
    ...typography.variants.labelSmall,
    fontWeight: "600",
    color: colors.light.surface.primary,
  },
  organizerName: {
    ...typography.variants.bodySmall,
    color: colors.light.text.secondary,
    flex: 1,
  },

  // CTA Buttons
  ctaButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    borderRadius: spacing[2],
    gap: spacing[1],
  },
  ctaPrimary: {
    backgroundColor: colors.brand.primary,
  },
  ctaOwner: {
    backgroundColor: colors.brand.primaryLight,
    borderWidth: 1,
    borderColor: colors.brand.primary,
  },
  ctaApplied: {
    backgroundColor: "***REMOVED***f0fdf4", // colors.semantic.success.bg
    borderWidth: 1,
    borderColor: "***REMOVED***22c55e", // colors.semantic.success.main
  },
  ctaFull: {
    backgroundColor: colors.light.background.tertiary,
  },
  ctaDisabled: {
    backgroundColor: colors.light.background.tertiary,
    opacity: 0.6,
  },
  ctaDefault: {
    backgroundColor: colors.light.background.secondary,
    borderWidth: 1,
    borderColor: colors.light.border.medium,
  },
  ctaTextPrimary: {
    ...typography.variants.labelSmall,
    color: colors.light.surface.primary,
    fontWeight: "600",
  },
  ctaTextOwner: {
    ...typography.variants.labelSmall,
    color: colors.brand.primary,
    fontWeight: "600",
  },
  ctaTextApplied: {
    ...typography.variants.labelSmall,
    color: "***REMOVED***16a34a", // colors.semantic.success.dark
    fontWeight: "600",
  },
  ctaTextSecondary: {
    ...typography.variants.labelSmall,
    color: colors.light.text.secondary,
    fontWeight: "500",
  },

  textExpired: {
    color: colors.light.text.tertiary,
  },
});
