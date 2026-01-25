/**
 * ChallengeDisplayCard Component
 * Componente para mostrar un challenge en modo solo lectura
 * Similar a ChallengeInfoCard pero sin capacidad de edición
 */

import React from "react";
import { View, Text, StyleSheet, Image } from "react-native";
import { Calendar, Users, MessageCircle } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { Card } from "@/components/ui/Card";
import type { Challenge } from "@/types/entities/challenge.entity";
import type { User } from "@/types/entities/user.entity";

interface ChallengeDisplayCardProps {
  challenge: Challenge;
  creator: User;
  reservationDate?: string;
  reservationTime?: string;
}

function getUserInitials(firstName: string, lastName?: string | null): string {
  const first = firstName.charAt(0).toUpperCase();
  const last = lastName ? lastName.charAt(0).toUpperCase() : "";
  return `${first}${last}`;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function ChallengeDisplayCard({
  challenge,
  creator,
  reservationDate,
  reservationTime,
}: ChallengeDisplayCardProps) {
  const initials = getUserInitials(creator.firstName, creator.lastName);
  const fullName = creator.lastName
    ? `${creator.firstName} ${creator.lastName}`
    : creator.firstName;
  const confirmedPlayers = challenge.confirmedPlayers ?? 0;

  return (
    <Card style={styles.postCard}>
      {/* Header con avatar y usuario */}
      <View style={styles.postHeader}>
        <View style={styles.postUserInfo}>
          {creator.profilePicture ? (
            <Image
              source={{ uri: creator.profilePicture }}
              style={styles.postAvatar}
            />
          ) : (
            <View style={styles.postAvatarPlaceholder}>
              <Text style={styles.postAvatarText}>{initials}</Text>
            </View>
          )}
          <View style={styles.postUserText}>
            <Text style={styles.postUserName}>{fullName}</Text>
            <Text style={styles.postSubtitle}>Busca rival para jugar</Text>
          </View>
        </View>
        <View style={styles.postBadge}>
          <Text style={styles.postBadgeText}>🎯 RETO</Text>
        </View>
      </View>

      {/* Mensaje del reto */}
      {challenge.message && (
        <View style={styles.postContent}>
          <Text style={styles.postMessage}>{challenge.message}</Text>
        </View>
      )}

      {/* Metadata del reto */}
      <View style={styles.postMetadata}>
        {/* Fecha y hora de reserva */}
        {reservationDate && reservationTime && (
          <View style={styles.metadataItem}>
            <Calendar size={18} color={colors.brand.primary} />
            <View style={styles.metadataContent}>
              <Text style={styles.metadataLabel}>Fecha del partido</Text>
              <Text style={styles.metadataValue}>
                {formatDate(reservationDate)} • {reservationTime}
              </Text>
            </View>
          </View>
        )}

        {/* Jugadores necesarios */}
        <View style={styles.metadataItem}>
          <Users size={18} color={colors.brand.primary} />
          <View style={styles.metadataContent}>
            <Text style={styles.metadataLabel}>Jugadores necesarios</Text>
            <Text style={styles.metadataValue}>{challenge.maxPlayers}</Text>
          </View>
        </View>

        {/* Jugadores confirmados */}
        <View style={styles.metadataItem}>
          <Users size={18} color={colors.semantic.success.main} />
          <View style={styles.metadataContent}>
            <Text style={styles.metadataLabel}>Jugadores confirmados</Text>
            <View style={styles.confirmedPlayersRow}>
              <Text style={styles.metadataValue}>{confirmedPlayers}</Text>
              <Text style={styles.maxPlayersText}>
                / {challenge.maxPlayers}
              </Text>
            </View>
          </View>
        </View>

        {/* Fecha de expiración */}
        {challenge.expiresAt && (
          <View style={styles.metadataItem}>
            <Calendar size={18} color={colors.semantic.warning.main} />
            <View style={styles.metadataContent}>
              <Text style={styles.metadataLabel}>Expira</Text>
              <Text style={styles.metadataValue}>
                {formatDate(challenge.expiresAt)}
              </Text>
            </View>
          </View>
        )}
      </View>

      {/* Footer informativo */}
      <View style={styles.postFooter}>
        <MessageCircle size={16} color={colors.light.text.secondary} />
        <Text style={styles.postFooterText}>
          Este reto fue publicado en el feed para buscar jugadores
        </Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  postCard: {
    padding: spacing[4],
    backgroundColor: colors.light.surface.primary,
    gap: spacing[4],
  },

  // Header
  postHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  postUserInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    flex: 1,
  },
  postAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  postAvatarPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.brand.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  postAvatarText: {
    ...typography.variants.h3,
    color: colors.light.surface.primary,
    fontWeight: typography.fontWeight.bold,
  },
  postUserText: {
    flex: 1,
  },
  postUserName: {
    ...typography.variants.label,
    color: colors.light.text.primary,
    fontWeight: typography.fontWeight.semibold,
    marginBottom: spacing[0.5],
  },
  postSubtitle: {
    ...typography.variants.caption,
    color: colors.light.text.secondary,
  },
  postBadge: {
    backgroundColor: colors.light.background.secondary,
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1],
    borderRadius: spacing.radius.sm,
    borderWidth: 1,
    borderColor: colors.brand.primary,
  },
  postBadgeText: {
    ...typography.variants.caption,
    color: colors.brand.primary,
    fontWeight: typography.fontWeight.bold,
  },

  // Content
  postContent: {
    paddingVertical: spacing[2],
  },
  postMessage: {
    ...typography.variants.body,
    color: colors.light.text.primary,
    lineHeight: 22,
  },

  // Metadata
  postMetadata: {
    gap: spacing[3],
    backgroundColor: colors.light.background.secondary,
    padding: spacing[3],
    borderRadius: spacing.radius.md,
  },
  metadataItem: {
    flexDirection: "row",
    gap: spacing[2],
    alignItems: "flex-start",
  },
  metadataContent: {
    flex: 1,
  },
  metadataLabel: {
    ...typography.variants.caption,
    color: colors.light.text.secondary,
    marginBottom: spacing[0.5],
  },
  metadataValue: {
    ...typography.variants.body,
    color: colors.light.text.primary,
    fontWeight: typography.fontWeight.medium,
  },
  confirmedPlayersRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: spacing[1],
  },
  maxPlayersText: {
    ...typography.variants.caption,
    color: colors.light.text.tertiary,
  },

  // Footer
  postFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    paddingTop: spacing[3],
    borderTopWidth: 1,
    borderTopColor: colors.light.border.light,
  },
  postFooterText: {
    ...typography.variants.caption,
    color: colors.light.text.secondary,
    flex: 1,
  },
});
