/**
 * ParticipantRow Component
 * Fila de participante para la lista de participantes
 */

import React from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Badge } from "@/components/ui/Badge";
import { colors, spacing, typography, shadows } from "@/styles/theme";
import type {
  ProposalParticipant,
  ApplicationStatus,
} from "../data/proposals.mock";

interface ParticipantRowProps {
  participant: ProposalParticipant;
  showActions?: boolean;
  isOrganizer?: boolean;
  onAccept?: () => void;
  onReject?: () => void;
  onContact?: () => void;
  onRemove?: () => void;
}

const statusLabels: Record<ApplicationStatus, string> = {
  pending: "Pendiente",
  accepted: "Confirmado",
  rejected: "Rechazado",
};

const statusVariants: Record<
  ApplicationStatus,
  "warning" | "success" | "error"
> = {
  pending: "warning",
  accepted: "success",
  rejected: "error",
};

export function ParticipantRow({
  participant,
  showActions = false,
  isOrganizer = false,
  onAccept,
  onReject,
  onContact,
  onRemove,
}: ParticipantRowProps) {
  const isPending = participant.applicationStatus === "pending";
  const isConfirmed = participant.applicationStatus === "accepted";

  return (
    <View style={styles.container}>
      {/* Avatar */}
      {participant.profilePicture ? (
        <Image
          source={{ uri: participant.profilePicture }}
          style={styles.avatar}
        />
      ) : (
        <View style={[styles.avatar, styles.avatarPlaceholder]}>
          <Text style={styles.avatarText}>
            {participant.firstName.charAt(0)}
            {participant.lastName?.charAt(0) || ""}
          </Text>
        </View>
      )}

      {/* Info */}
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {participant.firstName} {participant.lastName}
        </Text>
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Ionicons
              name="star"
              size={14}
              color={colors.semantic.warning.dark}
            />
            <Text style={styles.statText}>{participant.rating.toFixed(1)}</Text>
          </View>
          <View style={styles.stat}>
            <Ionicons
              name="trophy-outline"
              size={14}
              color={colors.light.text.tertiary}
            />
            <Text style={styles.statText}>
              {participant.matchesPlayed} partidos
            </Text>
          </View>
        </View>
      </View>

      {/* Status Badge (when not showing actions) */}
      {!showActions && (
        <Badge
          variant={statusVariants[participant.applicationStatus]}
          size="sm"
        >
          {statusLabels[participant.applicationStatus]}
        </Badge>
      )}

      {/* Actions */}
      {showActions && isOrganizer && (
        <View style={styles.actions}>
          {isPending && (
            <>
              <TouchableOpacity
                style={[styles.actionButton, styles.acceptButton]}
                onPress={onAccept}
              >
                <Ionicons name="checkmark" size={18} color="***REMOVED***ffffff" />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, styles.rejectButton]}
                onPress={onReject}
              >
                <Ionicons name="close" size={18} color="***REMOVED***ffffff" />
              </TouchableOpacity>
            </>
          )}
          {isConfirmed && (
            <>
              <TouchableOpacity
                style={[styles.actionButton, styles.contactButton]}
                onPress={onContact}
              >
                <Ionicons
                  name="chatbubble-outline"
                  size={16}
                  color={colors.brand.primary}
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, styles.phoneButton]}
                onPress={onContact}
              >
                <Ionicons
                  name="call-outline"
                  size={16}
                  color={colors.brand.primary}
                />
              </TouchableOpacity>
            </>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing[3],
    backgroundColor: colors.light.background.primary,
    borderRadius: spacing.radius.md,
    marginBottom: spacing[2],
    ...shadows.xs,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: spacing[3],
  },
  avatarPlaceholder: {
    backgroundColor: colors.brand.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    ...typography.variants.body,
    color: "***REMOVED***ffffff",
    fontWeight: "600",
  },
  info: {
    flex: 1,
  },
  name: {
    ...typography.variants.body,
    color: colors.light.text.primary,
    fontWeight: "600",
    marginBottom: spacing[1],
  },
  statsRow: {
    flexDirection: "row",
    gap: spacing[3],
  },
  stat: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
  },
  statText: {
    ...typography.variants.labelSmall,
    color: colors.light.text.secondary,
  },
  actions: {
    flexDirection: "row",
    gap: spacing[2],
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  acceptButton: {
    backgroundColor: colors.semantic.success.dark,
  },
  rejectButton: {
    backgroundColor: colors.semantic.error.dark,
  },
  contactButton: {
    backgroundColor: colors.light.background.tertiary,
    borderWidth: 1,
    borderColor: colors.brand.primary,
  },
  phoneButton: {
    backgroundColor: colors.light.background.tertiary,
    borderWidth: 1,
    borderColor: colors.brand.primary,
  },
});
