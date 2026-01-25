/**
 * ChallengeCard Component
 * Tarjeta de reto para el feed
 *
 * Muestra información del reto:
 * - Deporte, estado, fecha/hora
 * - Cancha (ubicación)
 * - Jugadores confirmados/necesarios
 * - Organizador
 * - Botón "Postularse"
 */

import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { colors, spacing, typography } from "@/styles/theme";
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
  const spotsLeft = challenge.playersNeeded;
  const isExpired = challenge.isExpired;
  const isExpiringSoon = challenge.isExpiringSoon;
  const canApply =
    !isExpired &&
    !isCurrentUserOrganizer &&
    challenge.status === ChallengeStatus.OPEN &&
    spotsLeft > 0;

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
          {/* Date & Time */}
          <View style={styles.row}>
            <View style={styles.iconContainer}>
              <Ionicons
                name="calendar-outline"
                size={18}
                color={
                  isExpired
                    ? colors.light.text.tertiary
                    : colors.light.text.secondary
                }
              />
            </View>
            <View style={styles.rowContent}>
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
            <View style={styles.iconContainer}>
              <Ionicons
                name="location-outline"
                size={18}
                color={
                  isExpired
                    ? colors.light.text.tertiary
                    : colors.light.text.secondary
                }
              />
            </View>
            <View style={styles.rowContent}>
              <Text
                style={[styles.locationName, isExpired && styles.textExpired]}
                numberOfLines={1}
              >
                {challenge.courtName}
              </Text>
              <Text
                style={[
                  styles.locationAddress,
                  isExpired && styles.textExpired,
                ]}
                numberOfLines={1}
              >
                {challenge.courtAddress}
              </Text>
            </View>
          </View>

          {/* Players info */}
          <View style={styles.detailsRow}>
            <View style={[styles.detailChip, isExpired && styles.chipExpired]}>
              <Ionicons
                name="people-outline"
                size={14}
                color={
                  isExpired ? colors.light.text.tertiary : colors.brand.primary
                }
              />
              <Text
                style={[styles.detailText, isExpired && styles.textExpired]}
              >
                {challenge.playersConfirmed}/{challenge.maxPlayers} jugadores
              </Text>
            </View>

            {/* Distance if available */}
            {challenge.distance !== undefined && (
              <View
                style={[styles.detailChip, isExpired && styles.chipExpired]}
              >
                <Ionicons
                  name="navigate-outline"
                  size={14}
                  color={
                    isExpired
                      ? colors.light.text.tertiary
                      : colors.light.text.secondary
                  }
                />
                <Text
                  style={[styles.detailText, isExpired && styles.textExpired]}
                >
                  {challenge.distance.toFixed(1)} km
                </Text>
              </View>
            )}
          </View>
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

          {/* Apply Button */}
          {showApplyButton && canApply && onApplyPress && (
            <Button
              variant="primary"
              onPress={() => {
                onApplyPress();
              }}
            >
              Postularse
            </Button>
          )}

          {/* Spots indicator when not applying */}
          {!canApply && spotsLeft > 0 && !isExpired && (
            <View style={styles.spotsIndicator}>
              <Text style={styles.spotsText}>
                {spotsLeft} cupo{spotsLeft !== 1 ? "s" : ""} disponible
                {spotsLeft !== 1 ? "s" : ""}
              </Text>
            </View>
          )}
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
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: spacing[2],
  },
  iconContainer: {
    width: 24,
    alignItems: "center",
    marginRight: spacing[2],
    paddingTop: 2,
  },
  rowContent: {
    flex: 1,
  },
  dateText: {
    ...typography.variants.body,
    fontWeight: "600",
    color: colors.light.text.primary,
  },
  timeText: {
    ...typography.variants.bodySmall,
    color: colors.light.text.secondary,
  },
  locationName: {
    ...typography.variants.body,
    fontWeight: "500",
    color: colors.light.text.primary,
  },
  locationAddress: {
    ...typography.variants.bodySmall,
    color: colors.light.text.secondary,
  },
  detailsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing[2],
    marginTop: spacing[2],
  },
  detailChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
    backgroundColor: colors.brand.primaryLight,
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1],
    borderRadius: 12,
  },
  chipExpired: {
    backgroundColor: colors.light.background.tertiary,
  },
  detailText: {
    ...typography.variants.labelSmall,
    color: colors.brand.primary,
    fontWeight: "500",
  },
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
  spotsIndicator: {
    backgroundColor: colors.light.background.tertiary,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    borderRadius: 12,
  },
  spotsText: {
    ...typography.variants.labelSmall,
    color: colors.light.text.secondary,
    fontWeight: "500",
  },
  textExpired: {
    color: colors.light.text.tertiary,
  },
});
