/**
 * ProposalCard Component
 * Tarjeta de propuesta para la lista de propuestas
 *
 * Adaptado para usar ProposalListItemVM con datos reales de Supabase
 * - Eliminado skillLevel y format que no existen en la BD
 * - Agregado indicador de expiración
 */

import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { colors, spacing, typography } from "@/styles/theme";
import type { ProposalListItemVM } from "../utils/proposalMappers";
import { ChallengeStatus } from "@/types/enums/ChallengeStatus";

interface ProposalCardProps {
  proposal: ProposalListItemVM;
  onPress: () => void;
}

const statusLabels: Record<ChallengeStatus, string> = {
  [ChallengeStatus.OPEN]: "Abierto",
  [ChallengeStatus.FULL]: "Completo",
  [ChallengeStatus.CONFIRMED]: "Confirmado",
  [ChallengeStatus.CANCELLED]: "Cancelado",
};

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

export function ProposalCard({ proposal, onPress }: ProposalCardProps) {
  const spotsLeft = proposal.playersNeeded;
  const isExpired = proposal.isExpired;
  const isExpiringSoon = proposal.isExpiringSoon;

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
              {proposal.sportName}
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
              variant={isExpired ? "neutral" : statusVariants[proposal.status]}
              size="sm"
            >
              {statusLabels[proposal.status]}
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
                {formatDate(proposal.date)}
              </Text>
              <Text style={[styles.timeText, isExpired && styles.textExpired]}>
                {formatTime(proposal.startTime)} -{" "}
                {formatTime(proposal.endTime)}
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
                {proposal.courtName}
              </Text>
              <Text
                style={[
                  styles.locationAddress,
                  isExpired && styles.textExpired,
                ]}
                numberOfLines={1}
              >
                {proposal.courtAddress}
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
                {proposal.playersConfirmed}/{proposal.maxPlayers} jugadores
              </Text>
            </View>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          {/* Organizer */}
          <View style={styles.organizer}>
            {proposal.organizerAvatar ? (
              <Image
                source={{ uri: proposal.organizerAvatar }}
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
                  {proposal.organizerName.charAt(0)}
                </Text>
              </View>
            )}
            <Text
              style={[styles.organizerName, isExpired && styles.textExpired]}
              numberOfLines={1}
            >
              {proposal.organizerName}
            </Text>
          </View>

          {/* Spots */}
          <View style={styles.spots}>
            <Text
              style={[
                styles.spotsText,
                spotsLeft === 0 && styles.spotsFull,
                isExpired && styles.textExpired,
              ]}
            >
              {isExpired
                ? "Expirado"
                : spotsLeft > 0
                  ? `${spotsLeft} lugar${spotsLeft > 1 ? "es" : ""}`
                  : "Completo"}
            </Text>
            <Ionicons
              name={
                isExpired
                  ? "time-outline"
                  : spotsLeft > 0
                    ? "person-add-outline"
                    : "checkmark-circle"
              }
              size={16}
              color={
                isExpired
                  ? colors.light.text.tertiary
                  : spotsLeft > 0
                    ? colors.brand.primary
                    : colors.semantic.success.dark
              }
            />
          </View>
        </View>
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.card.padding,
    marginHorizontal: spacing.screen.horizontal,
    marginBottom: spacing[3],
  },
  cardExpired: {
    opacity: 0.6,
    backgroundColor: colors.light.background.secondary,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing[3],
  },
  headerBadges: {
    flexDirection: "row",
    gap: spacing[1],
  },
  sportBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.light.background.tertiary,
    paddingHorizontal: spacing[2.5],
    paddingVertical: spacing[1],
    borderRadius: spacing.radius.full,
    gap: spacing[1],
  },
  sportText: {
    ...typography.variants.labelSmall,
    color: colors.brand.primary,
    fontWeight: "600",
  },
  content: {
    gap: spacing[2.5],
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing[2.5],
  },
  iconContainer: {
    width: 24,
    alignItems: "center",
    paddingTop: 2,
  },
  rowContent: {
    flex: 1,
  },
  dateText: {
    ...typography.variants.body,
    color: colors.light.text.primary,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  timeText: {
    ...typography.variants.bodySmall,
    color: colors.light.text.secondary,
  },
  locationName: {
    ...typography.variants.body,
    color: colors.light.text.primary,
  },
  locationAddress: {
    ...typography.variants.bodySmall,
    color: colors.light.text.secondary,
  },
  detailsRow: {
    flexDirection: "row",
    gap: spacing[2],
    marginTop: spacing[1],
  },
  detailChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.light.background.secondary,
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1],
    borderRadius: spacing.radius.sm,
    gap: spacing[1],
  },
  detailText: {
    ...typography.variants.labelSmall,
    color: colors.light.text.secondary,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: spacing[3],
    paddingTop: spacing[3],
    borderTopWidth: 1,
    borderTopColor: colors.light.border.light,
  },
  organizer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    flex: 1,
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  avatarPlaceholder: {
    backgroundColor: colors.brand.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    ...typography.variants.labelSmall,
    color: "***REMOVED***ffffff",
    fontWeight: "600",
  },
  organizerName: {
    ...typography.variants.bodySmall,
    color: colors.light.text.secondary,
    flex: 1,
  },
  spots: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
  },
  spotsText: {
    ...typography.variants.labelSmall,
    color: colors.brand.primary,
    fontWeight: "600",
  },
  spotsFull: {
    color: colors.semantic.success.dark,
  },
  // Expired styles
  textExpired: {
    color: colors.light.text.tertiary,
  },
  chipExpired: {
    backgroundColor: colors.light.background.tertiary,
  },
  avatarExpired: {
    opacity: 0.5,
  },
  avatarPlaceholderExpired: {
    backgroundColor: colors.light.text.tertiary,
  },
});
