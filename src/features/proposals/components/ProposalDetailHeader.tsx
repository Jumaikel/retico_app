/**
 * ProposalDetailHeader Component
 * Header con gradiente para el detalle de propuesta
 *
 * Actualizado para usar ProposalVM de Supabase
 * - Eliminado skillLevel y format que no existen en la BD
 * - Mejorada visualización sin información inferida incorrectamente
 */

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { Badge } from "@/components/ui/Badge";
import { spacing, typography, gradients } from "@/styles/theme";
import type { ProposalVM } from "../utils/proposalMappers";
import { ChallengeStatus } from "@/types/enums/ChallengeStatus";

interface ProposalDetailHeaderProps {
  proposal: ProposalVM;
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
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  };
  return date.toLocaleDateString("es-CR", options);
}

function formatTime(time: string): string {
  return time.substring(0, 5);
}

export function ProposalDetailHeader({ proposal }: ProposalDetailHeaderProps) {
  const spotsLeft = proposal.maxPlayers - proposal.playersConfirmed;
  const progressPercentage = Math.round(
    (proposal.playersConfirmed / proposal.maxPlayers) * 100,
  );

  return (
    <LinearGradient
      colors={[...gradients.primary.colors]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      {/* Top Row */}
      <View style={styles.topRow}>
        <View style={styles.sportBadge}>
          <Ionicons name="tennisball" size={18} color="***REMOVED***ffffff" />
          <Text style={styles.sportText}>{proposal.sport.name}</Text>
        </View>
        <Badge variant={statusVariants[proposal.status]} size="md">
          {statusLabels[proposal.status]}
        </Badge>
      </View>

      {/* Court Name */}
      <View style={styles.courtNameContainer}>
        <Ionicons name="location" size={20} color="rgba(255,255,255,0.9)" />
        <Text style={styles.courtName}>{proposal.location.courtName}</Text>
      </View>

      {/* Date & Time */}
      <View style={styles.dateTimeContainer}>
        <View style={styles.dateRow}>
          <Ionicons name="calendar" size={20} color="rgba(255,255,255,0.8)" />
          <Text style={styles.dateText}>{formatDate(proposal.date)}</Text>
        </View>
        <View style={styles.timeRow}>
          <Ionicons name="time" size={20} color="rgba(255,255,255,0.8)" />
          <Text style={styles.timeText}>
            {formatTime(proposal.startTime)} - {formatTime(proposal.endTime)}
          </Text>
        </View>
      </View>

      {/* Players Info */}
      <View style={styles.playersContainer}>
        <View style={styles.playersInfo}>
          <Ionicons name="people" size={24} color="***REMOVED***ffffff" />
          <View style={styles.playersTextContainer}>
            <Text style={styles.playersCount}>
              {proposal.playersConfirmed} de {proposal.maxPlayers} jugadores
            </Text>
            <Text style={styles.playersSubtext}>
              {spotsLeft > 0
                ? `${spotsLeft} lugar${spotsLeft !== 1 ? "es" : ""} disponible${spotsLeft !== 1 ? "s" : ""}`
                : "Cupo completo"}
            </Text>
          </View>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${progressPercentage}%`,
                },
              ]}
            />
          </View>
          <Text style={styles.progressPercentage}>{progressPercentage}%</Text>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.card.padding,
    paddingTop: spacing[6],
    paddingBottom: spacing[5],
    borderRadius: spacing.radius.lg,
    marginHorizontal: spacing.screen.horizontal,
    marginTop: spacing[3],
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing[4],
  },
  sportBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1.5],
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1.5],
    borderRadius: spacing.radius.full,
  },
  sportText: {
    ...typography.variants.label,
    color: "***REMOVED***ffffff",
    fontWeight: "600",
  },
  courtNameContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    marginBottom: spacing[3],
  },
  courtName: {
    ...typography.variants.h3,
    color: "***REMOVED***ffffff",
    fontWeight: "700",
    flex: 1,
  },
  dateTimeContainer: {
    marginBottom: spacing[4],
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    marginBottom: spacing[1],
  },
  dateText: {
    ...typography.variants.body,
    color: "rgba(255,255,255,0.95)",
    fontWeight: "500",
    textTransform: "capitalize",
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  timeText: {
    ...typography.variants.body,
    color: "rgba(255,255,255,0.9)",
  },
  playersContainer: {
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: spacing.radius.md,
    padding: spacing[3],
  },
  playersInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    marginBottom: spacing[3],
  },
  playersTextContainer: {
    flex: 1,
  },
  playersCount: {
    ...typography.variants.bodyLarge,
    color: "***REMOVED***ffffff",
    fontWeight: "600",
    marginBottom: spacing[0.5],
  },
  playersSubtext: {
    ...typography.variants.bodySmall,
    color: "rgba(255,255,255,0.8)",
  },
  progressContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: "rgba(255,255,255,0.25)",
    borderRadius: spacing.radius.full,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "***REMOVED***ffffff",
    borderRadius: spacing.radius.full,
  },
  progressPercentage: {
    ...typography.variants.labelSmall,
    color: "***REMOVED***ffffff",
    fontWeight: "600",
    minWidth: 40,
    textAlign: "right",
  },
});
