/**
 * ChallengeCard Component
 * Tarjeta de reto para el feed - Estilo post de red social
 *
 * Diseño inspirado en redes sociales:
 * - Header con avatar, nombre y rating del organizador
 * - Contenido del reto con mensaje e información
 * - Footer con detalles de la cancha y ubicación
 * - Botón de postularse prominente
 */

import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import {
  Calendar,
  MapPin,
  Users,
  Star,
  MessageCircle,
} from "lucide-react-native";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { colors, spacing, typography, shadows } from "@/styles/theme";
import type { ChallengeFeedItemVM } from "../shared/types";
import { ChallengeStatus } from "@/types/enums/ChallengeStatus";
import { MatchStatus } from "@/types/enums/ProposalStatus";

interface ChallengeCardProps {
  challenge: ChallengeFeedItemVM;
  onPress: () => void;
  onApplyPress?: () => void;
  onCancelPress?: () => void;
  onMessagePress?: () => void;
  onViewReservationPress?: () => void;
  showApplyButton?: boolean;
  isCurrentUserOrganizer?: boolean;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const options: Intl.DateTimeFormatOptions = {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  };
  return date.toLocaleDateString("es-ES", options);
}

function formatTime(time: string): string {
  return time.substring(0, 5);
}

function getInitials(name: string): string {
  const parts = name.split(" ");
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
}

export function ChallengeCard({
  challenge,
  onPress,
  onApplyPress,
  onCancelPress,
  onMessagePress,
  onViewReservationPress,
  showApplyButton = true,
  isCurrentUserOrganizer = false,
}: ChallengeCardProps) {
  const isExpired = challenge.isExpired;
  const hasApplied = challenge.hasApplied;
  const isFull = challenge.status === ChallengeStatus.FULL;
  const isCancelled = challenge.status === ChallengeStatus.CANCELLED;
  const isConfirmed = challenge.status === ChallengeStatus.CONFIRMED;
  const isRejected = challenge.userApplicationStatus === MatchStatus.REJECTED;

  const canApply =
    !isExpired &&
    !isCurrentUserOrganizer &&
    !hasApplied &&
    !isFull &&
    !isCancelled &&
    challenge.status === ChallengeStatus.OPEN;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.95}>
      <Card style={[styles.card, isExpired && styles.cardExpired]} elevated>
        {/* Header - Organizador con rating */}
        <View style={styles.header}>
          <View style={styles.userInfo}>
            {challenge.organizerAvatar ? (
              <Image
                source={{ uri: challenge.organizerAvatar }}
                style={styles.avatar}
              />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarText}>
                  {getInitials(challenge.organizerName)}
                </Text>
              </View>
            )}
            <View style={styles.userText}>
              <Text style={styles.userName}>{challenge.organizerName}</Text>
              <View style={styles.userMeta}>
                {challenge.organizerRating !== null && (
                  <>
                    <Star
                      size={14}
                      color={colors.semantic.warning.main}
                      fill={colors.semantic.warning.main}
                    />
                    <Text style={styles.ratingText}>
                      {challenge.organizerRating.toFixed(1)}
                    </Text>
                  </>
                )}
                <Text style={styles.subtitle}>• Busca rival</Text>
              </View>
            </View>
          </View>
          <View style={styles.headerBadge}>
            <Text style={styles.badgeText}>🎯 RETO</Text>
          </View>
        </View>

        {/* Mensaje del reto */}
        {challenge.description && (
          <View style={styles.messageContent}>
            <Text style={styles.messageText} numberOfLines={3}>
              {challenge.description}
            </Text>
          </View>
        )}

        {/* Información del reto */}
        <View style={styles.infoSection}>
          {/* Fecha y hora */}
          <View style={styles.infoRow}>
            <Calendar size={18} color={colors.brand.primary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Fecha del partido</Text>
              <Text style={styles.infoValue}>
                {formatDate(challenge.date)} • {formatTime(challenge.startTime)}{" "}
                - {formatTime(challenge.endTime)}
              </Text>
            </View>
          </View>

          {/* Jugadores */}
          <View style={styles.infoRow}>
            <Users size={18} color={colors.brand.primary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Jugadores</Text>
              <Text style={styles.infoValue}>
                {challenge.playersConfirmed || 0} confirmados de{" "}
                {challenge.maxPlayers} necesarios
              </Text>
            </View>
          </View>

          {/* Cancha y ubicación */}
          <View style={styles.infoRow}>
            <MapPin size={18} color={colors.brand.primary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Cancha</Text>
              <Text style={styles.infoValue}>{challenge.courtName}</Text>
              <Text style={styles.infoSubValue}>
                {challenge.courtAddress}
                {challenge.distance !== undefined &&
                  ` • ${challenge.distance.toFixed(1)} km`}
              </Text>
            </View>
          </View>
        </View>

        {/* Estado badges */}
        {(isExpired ||
          hasApplied ||
          isFull ||
          isConfirmed ||
          isCancelled ||
          isRejected) && (
          <View style={styles.statusBadges}>
            {isExpired && <Badge variant="error">Expirado</Badge>}
            {isRejected && !isExpired && (
              <Badge variant="error">Postulación rechazada</Badge>
            )}
            {hasApplied && !isExpired && !isRejected && (
              <Badge variant="success">Ya te postulaste</Badge>
            )}
            {isFull && !isExpired && !hasApplied && (
              <Badge variant="warning">Cupo completo</Badge>
            )}
            {isConfirmed && !isExpired && (
              <Badge variant="info">Confirmado</Badge>
            )}
            {isCancelled && <Badge variant="error">Cancelado</Badge>}
          </View>
        )}

        {/* Footer con botón de acción */}
        <View style={styles.footer}>
          <View style={styles.footerInfo}>
            <MessageCircle size={16} color={colors.light.text.secondary} />
            <Text style={styles.footerText}>
              {isCurrentUserOrganizer
                ? "Tu reto • Ver postulaciones"
                : !showApplyButton
                  ? "Ver detalles de la reserva"
                  : "Postúlate y el organizador te contactará"}
            </Text>
          </View>
        </View>

        {/* Botón de acción */}
        {!isExpired && !isCancelled && (
          <View style={styles.actionButton}>
            {isCurrentUserOrganizer ? (
              <Button
                variant="secondary"
                onPress={onPress}
                style={styles.button}
              >
                Ver postulaciones
              </Button>
            ) : !showApplyButton && onViewReservationPress ? (
              // Vista admin: botón para ver reserva
              <Button
                variant="primary"
                onPress={onViewReservationPress}
                style={styles.button}
              >
                Ver reserva
              </Button>
            ) : isRejected ? (
              <Button
                variant="secondary"
                onPress={onPress}
                style={styles.button}
              >
                Ver detalles
              </Button>
            ) : hasApplied ? (
              <View style={{ gap: spacing[2] }}>
                {onMessagePress && (
                  <Button
                    variant="primary"
                    onPress={onMessagePress}
                    style={styles.button}
                  >
                    Enviar mensaje
                  </Button>
                )}
                <Button
                  variant="outline"
                  onPress={onCancelPress || onPress}
                  style={styles.button}
                >
                  {onCancelPress
                    ? "Cancelar postulación"
                    : "Ver mi postulación"}
                </Button>
              </View>
            ) : canApply && onApplyPress ? (
              <Button
                variant="primary"
                onPress={onApplyPress}
                style={styles.button}
              >
                ¡Postúlate ahora!
              </Button>
            ) : (
              <Button
                variant="secondary"
                onPress={onPress}
                style={styles.button}
              >
                Ver detalles
              </Button>
            )}
          </View>
        )}
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: spacing[4],
    marginVertical: spacing[2],
    padding: 0,
    overflow: "hidden",
    ...shadows.md,
  },
  cardExpired: {
    opacity: 0.6,
  },

  // Header - Estilo post
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: spacing[4],
    paddingBottom: spacing[3],
  },
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: spacing[3],
  },
  avatarPlaceholder: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.brand.primary,
    justifyContent: "center",
    alignItems: "center",
    marginRight: spacing[3],
  },
  avatarText: {
    ...typography.variants.body,
    color: colors.light.surface.primary,
    fontWeight: "700",
  },
  userText: {
    flex: 1,
  },
  userName: {
    ...typography.variants.body,
    fontWeight: "700",
    color: colors.light.text.primary,
    marginBottom: 2,
  },
  userMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
  },
  ratingText: {
    ...typography.variants.bodySmall,
    fontWeight: "600",
    color: colors.light.text.primary,
  },
  subtitle: {
    ...typography.variants.bodySmall,
    color: colors.light.text.secondary,
  },
  headerBadge: {
    backgroundColor: colors.semantic.info.bg,
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1],
    borderRadius: spacing[1],
  },
  badgeText: {
    ...typography.variants.labelSmall,
    fontWeight: "600",
    color: colors.semantic.info.dark,
  },

  // Mensaje
  messageContent: {
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[3],
  },
  messageText: {
    ...typography.variants.body,
    color: colors.light.text.primary,
    lineHeight: 22,
  },

  // Información del reto
  infoSection: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    backgroundColor: colors.light.background.tertiary,
    gap: spacing[3],
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing[2],
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    ...typography.variants.labelSmall,
    color: colors.light.text.secondary,
    marginBottom: 2,
  },
  infoValue: {
    ...typography.variants.body,
    fontWeight: "600",
    color: colors.light.text.primary,
  },
  infoSubValue: {
    ...typography.variants.bodySmall,
    color: colors.light.text.secondary,
    marginTop: 2,
  },

  // Status badges
  statusBadges: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing[2],
    paddingHorizontal: spacing[4],
    paddingTop: spacing[3],
  },

  // Footer
  footer: {
    padding: spacing[4],
    paddingTop: spacing[3],
    paddingBottom: spacing[2],
  },
  footerInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  footerText: {
    ...typography.variants.bodySmall,
    color: colors.light.text.secondary,
    flex: 1,
  },

  // Action button
  actionButton: {
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[4],
  },
  button: {
    width: "100%",
  },
});
