/**
 * ProposalDetailHeader Component
 * Header con gradiente para el detalle de propuesta
 */

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { Badge } from "@/components/ui/Badge";
import { spacing, typography, gradients } from "@/styles/theme";
import type {
  ProposalVM,
  ProposalStatus,
  SkillLevel,
} from "../data/proposals.mock";

interface ProposalDetailHeaderProps {
  proposal: ProposalVM;
}

const statusLabels: Record<ProposalStatus, string> = {
  open: "Abierto",
  closed: "Cerrado",
  confirmed: "Confirmado",
  cancelled: "Cancelado",
};

const statusVariants: Record<
  ProposalStatus,
  "success" | "warning" | "info" | "error" | "neutral"
> = {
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
  const spotsLeft = proposal.playersNeeded - proposal.playersConfirmed;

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

      {/* Match Info */}
      <View style={styles.infoRow}>
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Formato</Text>
          <Text style={styles.infoValue}>{proposal.format}</Text>
        </View>
        <View style={styles.infoSeparator} />
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Nivel</Text>
          <Text style={styles.infoValue}>
            {skillLevelLabels[proposal.skillLevel]}
          </Text>
        </View>
        <View style={styles.infoSeparator} />
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Lugares</Text>
          <Text style={styles.infoValue}>
            {spotsLeft > 0 ? `${spotsLeft} disponibles` : "Completo"}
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
                width: `${(proposal.playersConfirmed / proposal.playersNeeded) * 100}%`,
              },
            ]}
          />
        </View>
        <Text style={styles.progressText}>
          {proposal.playersConfirmed}/{proposal.playersNeeded} jugadores
        </Text>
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
    ...typography.variants.bodyLarge,
    color: "***REMOVED***ffffff",
    fontWeight: "600",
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
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: spacing.radius.md,
    padding: spacing[3],
    marginBottom: spacing[4],
  },
  infoItem: {
    flex: 1,
    alignItems: "center",
  },
  infoLabel: {
    ...typography.variants.labelSmall,
    color: "rgba(255,255,255,0.7)",
    marginBottom: spacing[0.5],
  },
  infoValue: {
    ...typography.variants.bodySmall,
    color: "***REMOVED***ffffff",
    fontWeight: "600",
  },
  infoSeparator: {
    width: 1,
    height: 32,
    backgroundColor: "rgba(255,255,255,0.3)",
  },
  progressContainer: {
    gap: spacing[1.5],
  },
  progressBar: {
    height: 6,
    backgroundColor: "rgba(255,255,255,0.3)",
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "***REMOVED***ffffff",
    borderRadius: 3,
  },
  progressText: {
    ...typography.variants.labelSmall,
    color: "rgba(255,255,255,0.9)",
    textAlign: "right",
  },
});
