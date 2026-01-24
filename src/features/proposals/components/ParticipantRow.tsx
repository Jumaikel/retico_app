/**
 * ParticipantRow Component
 * Fila de participante para la lista de participantes
 *
 * Actualizado para usar ProposalParticipantVM
 * - Eliminado rating y matchesPlayed que no existen en el contexto de propuestas
 */

import React from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Badge } from "@/components/ui/Badge";
import { colors, spacing, typography, shadows } from "@/styles/theme";
import type { ProposalParticipantVM } from "../utils/proposalMappers";
import { MatchStatus } from "@/types/enums/ProposalStatus";

interface ParticipantRowProps {
  participant: ProposalParticipantVM;
  showActions?: boolean;
  isOrganizer?: boolean;
  onAccept?: () => void;
  onReject?: () => void;
  onContact?: () => void;
  onRemove?: () => void;
}

const statusLabels: Record<MatchStatus, string> = {
  [MatchStatus.PENDING]: "Pendiente",
  [MatchStatus.ACCEPTED]: "Confirmado",
  [MatchStatus.REJECTED]: "Rechazado",
  [MatchStatus.CANCELLED]: "Cancelado",
};

const statusVariants: Record<
  MatchStatus,
  "warning" | "success" | "error" | "neutral"
> = {
  [MatchStatus.PENDING]: "warning",
  [MatchStatus.ACCEPTED]: "success",
  [MatchStatus.REJECTED]: "error",
  [MatchStatus.CANCELLED]: "neutral",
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
  const isPending = participant.applicationStatus === MatchStatus.PENDING;
  const isConfirmed = participant.applicationStatus === MatchStatus.ACCEPTED;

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
        {participant.phone && (
          <View style={styles.phoneRow}>
            <Ionicons
              name="call-outline"
              size={14}
              color={colors.light.text.tertiary}
            />
            <Text style={styles.phoneText}>{participant.phone}</Text>
          </View>
        )}
        {participant.appliedAt && (
          <Text style={styles.appliedAtText}>
            Postulado {formatRelativeDate(participant.appliedAt)}
          </Text>
        )}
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

function formatRelativeDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "hoy";
  if (diffDays === 1) return "ayer";
  if (diffDays < 7) return `hace ${diffDays} días`;
  return date.toLocaleDateString("es-CR", { day: "numeric", month: "short" });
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
    marginBottom: spacing[0.5],
  },
  phoneRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
    marginBottom: spacing[0.5],
  },
  phoneText: {
    ...typography.variants.labelSmall,
    color: colors.light.text.secondary,
  },
  appliedAtText: {
    ...typography.variants.labelSmall,
    color: colors.light.text.tertiary,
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
