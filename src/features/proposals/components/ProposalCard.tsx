/**
 * ProposalCard Component
 * Tarjeta de propuesta para la lista de propuestas
 */

import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { colors, spacing, typography } from "@/styles/theme";
import type {
  ProposalVM,
  ProposalStatus,
  SkillLevel,
} from "../data/proposals.mock";

interface ProposalCardProps {
  proposal: ProposalVM;
  onPress: () => void;
}

const statusLabels: Record<ProposalStatus, string> = {
  open: "Abierto",
  closed: "Cerrado",
  confirmed: "Confirmado",
  cancelled: "Cancelado",
};

const statusVariants: Record<ProposalStatus, "success" | "warning" | "info" | "error" | "neutral"> = {
  open: "success",
  closed: "neutral",
  confirmed: "info",
  cancelled: "error",
};

const skillLevelLabels: Record<SkillLevel, string> = {
  beginner: "Principiante",
  intermediate: "Intermedio",
  advanced: "Avanzado",
  expert: "Experto",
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
  const spotsLeft = proposal.playersNeeded - proposal.playersConfirmed;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <Card style={styles.card} elevated>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.sportBadge}>
            <Ionicons
              name="tennisball-outline"
              size={16}
              color={colors.brand.primary}
            />
            <Text style={styles.sportText}>{proposal.sport.name}</Text>
          </View>
          <Badge
            variant={statusVariants[proposal.status]}
            size="sm"
          >
            {statusLabels[proposal.status]}
          </Badge>
        </View>

        {/* Main Content */}
        <View style={styles.content}>
          {/* Date & Time */}
          <View style={styles.row}>
            <View style={styles.iconContainer}>
              <Ionicons
                name="calendar-outline"
                size={18}
                color={colors.light.text.secondary}
              />
            </View>
            <View style={styles.rowContent}>
              <Text style={styles.dateText}>{formatDate(proposal.date)}</Text>
              <Text style={styles.timeText}>
                {formatTime(proposal.startTime)} - {formatTime(proposal.endTime)}
              </Text>
            </View>
          </View>

          {/* Location */}
          <View style={styles.row}>
            <View style={styles.iconContainer}>
              <Ionicons
                name="location-outline"
                size={18}
                color={colors.light.text.secondary}
              />
            </View>
            <View style={styles.rowContent}>
              <Text style={styles.locationName} numberOfLines={1}>
                {proposal.location.courtName}
              </Text>
              <Text style={styles.locationAddress} numberOfLines={1}>
                {proposal.location.address}
              </Text>
            </View>
          </View>

          {/* Format & Players */}
          <View style={styles.detailsRow}>
            <View style={styles.detailChip}>
              <Ionicons
                name="people-outline"
                size={14}
                color={colors.brand.primary}
              />
              <Text style={styles.detailText}>{proposal.format}</Text>
            </View>
            <View style={styles.detailChip}>
              <Ionicons
                name="trophy-outline"
                size={14}
                color={colors.brand.primary}
              />
              <Text style={styles.detailText}>
                {skillLevelLabels[proposal.skillLevel]}
              </Text>
            </View>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          {/* Organizer */}
          <View style={styles.organizer}>
            {proposal.organizer.profilePicture ? (
              <Image
                source={{ uri: proposal.organizer.profilePicture }}
                style={styles.avatar}
              />
            ) : (
              <View style={[styles.avatar, styles.avatarPlaceholder]}>
                <Text style={styles.avatarText}>
                  {proposal.organizer.firstName.charAt(0)}
                </Text>
              </View>
            )}
            <Text style={styles.organizerName} numberOfLines={1}>
              {proposal.organizer.firstName} {proposal.organizer.lastName}
            </Text>
          </View>

          {/* Spots */}
          <View style={styles.spots}>
            <Text
              style={[
                styles.spotsText,
                spotsLeft === 0 && styles.spotsFull,
              ]}
            >
              {spotsLeft > 0
                ? `${spotsLeft} lugar${spotsLeft > 1 ? "es" : ""}`
                : "Completo"}
            </Text>
            <Ionicons
              name={spotsLeft > 0 ? "person-add-outline" : "checkmark-circle"}
              size={16}
              color={
                spotsLeft > 0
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
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing[3],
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
});
