/**
 * ReservationDetailComponents
 * Componentes para la pantalla de detalles de reservación
 */

import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
} from "react-native";
import {
  Calendar,
  Clock,
  MapPin,
  User,
  Phone,
  Mail,
  Trophy,
  Users,
  MessageSquare,
  CheckCircle,
  XCircle,
  Star,
  MessageCircle,
  Wallet,
} from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ReservationStatus } from "@/types/enums/ReservationStatus";
import type { User as UserType } from "@/types/entities/user.entity";
import type { Court } from "@/types/entities/court.entity";
import type { Sport } from "@/types/entities/sport.entity";
import type { Challenge } from "@/types/entities/challenge.entity";
import { statusConfig } from "../constants/bookings";
import { YesNo } from "@/types/enums/UserRole";

// ============================================================================
// Status Badge Component
// ============================================================================
interface ReservationStatusBadgeProps {
  status: ReservationStatus;
}

export function ReservationStatusBadge({
  status,
}: ReservationStatusBadgeProps) {
  const config = statusConfig[status] || {
    label: status,
    color: colors.light.text.secondary,
  };

  const variant =
    status === ReservationStatus.PENDING
      ? "warning"
      : status === ReservationStatus.ACCEPTED
        ? "success"
        : status === ReservationStatus.REJECTED
          ? "error"
          : status === ReservationStatus.CANCELLED
            ? "error"
            : status === ReservationStatus.PAID
              ? "info"
              : "info";

  return (
    <View style={styles.statusContainer}>
      <Badge variant={variant} size="lg">
        {config.label}
      </Badge>
    </View>
  );
}

// ============================================================================
// Date and Time Card Component
// ============================================================================
interface DateTimeInfoCardProps {
  date: string;
  startTime: string;
  endTime: string;
}

export function DateTimeInfoCard({
  date,
  startTime,
  endTime,
}: DateTimeInfoCardProps) {
  const dateObj = new Date(date);
  const dayName = dateObj.toLocaleDateString("es-CR", { weekday: "long" });
  const dayNumber = dateObj.getDate();
  const monthName = dateObj.toLocaleDateString("es-CR", { month: "long" });
  const year = dateObj.getFullYear();

  const timeRange = `${startTime.substring(0, 5)} - ${endTime.substring(0, 5)}`;

  return (
    <Card style={styles.card}>
      <View style={styles.cardHeader}>
        <Calendar size={20} color={colors.brand.primary} />
        <Text style={styles.cardTitle}>Fecha y Hora</Text>
      </View>

      <View style={styles.cardContent}>
        <View style={styles.dateTimeDisplay}>
          <View style={styles.dateBlock}>
            <Text style={styles.dayNumber}>{dayNumber}</Text>
            <Text style={styles.monthName}>{monthName}</Text>
            <Text style={styles.yearText}>{year}</Text>
            <Text style={styles.dayName}>{dayName}</Text>
          </View>

          <View style={styles.timeDivider} />

          <View style={styles.timeBlock}>
            <Clock size={32} color={colors.brand.primary} />
            <Text style={styles.timeText}>{timeRange}</Text>
          </View>
        </View>
      </View>
    </Card>
  );
}

// ============================================================================
// Court Info Card Component
// ============================================================================
interface CourtInfoCardProps {
  court: Court;
  sport: Sport;
  rating?: number | null;
  onOpenMap?: () => void;
}

export function CourtInfoCard({
  court,
  sport,
  rating,
  onOpenMap,
}: CourtInfoCardProps) {
  const hasLocation = court.latitude && court.longitude;

  return (
    <Card style={styles.card}>
      <View style={styles.cardHeader}>
        <MapPin size={20} color={colors.brand.primary} />
        <Text style={styles.cardTitle}>Cancha</Text>
        {rating !== null && rating !== undefined && (
          <View style={styles.ratingContainer}>
            <Star
              size={16}
              color={colors.semantic.warning.main}
              fill={colors.semantic.warning.main}
            />
            <Text style={styles.ratingText}>{rating.toFixed(1)}</Text>
          </View>
        )}
      </View>

      <View style={styles.cardContent}>
        <View style={styles.courtHeader}>
          <Text style={styles.courtName}>{court.name}</Text>
        </View>
        <Badge variant="info" size="sm">
          {sport.name}
        </Badge>

        {court.address && (
          <View style={styles.locationRow}>
            <MapPin size={16} color={colors.light.text.secondary} />
            <Text style={styles.locationText}>{court.address}</Text>
          </View>
        )}

        {court.phone && (
          <View style={styles.locationRow}>
            <Phone size={16} color={colors.light.text.secondary} />
            <Text style={styles.locationText}>{court.phone}</Text>
          </View>
        )}

        {/* Botón para abrir mapa */}
        {hasLocation && onOpenMap && (
          <View style={styles.mapButtonContainer}>
            <Button onPress={onOpenMap} variant="outline">
              <View style={styles.mapButtonContent}>
                <MapPin size={18} color={colors.brand.primary} />
                <Text style={styles.mapButtonText}>Abrir en Mapa</Text>
              </View>
            </Button>
          </View>
        )}
      </View>
    </Card>
  );
}

// ============================================================================
// User Info Card Component
// ============================================================================
interface UserInfoCardProps {
  user: UserType;
  title?: string;
  rating?: number | null;
  isAdmin?: boolean;
  onRate?: (rating: number) => void;
  ratingLoading?: boolean;
}

export function UserInfoCard({
  user,
  title = "Usuario",
  rating,
  isAdmin = false,
  onRate,
  ratingLoading = false,
}: UserInfoCardProps) {
  const [selectedRating, setSelectedRating] = React.useState(0);
  const fullName = `${user.firstName} ${user.lastName || ""}`.trim();

  const ratingLabels = ["Muy malo", "Malo", "Regular", "Bueno", "Excelente"];

  const handleRatePress = (star: number) => {
    if (!isAdmin || !onRate || ratingLoading) return;
    setSelectedRating(star);
    onRate(star);
  };

  return (
    <Card style={styles.card}>
      <View style={styles.cardHeader}>
        <User size={20} color={colors.brand.primary} />
        <Text style={styles.cardTitle}>{title}</Text>
        {rating !== null && rating !== undefined && (
          <View style={styles.ratingContainer}>
            <Star
              size={16}
              color={colors.semantic.warning.main}
              fill={colors.semantic.warning.main}
            />
            <Text style={styles.ratingText}>{rating.toFixed(1)}</Text>
          </View>
        )}
      </View>

      <View style={styles.cardContent}>
        <InfoRow
          icon={<User size={18} color={colors.light.text.secondary} />}
          label="Nombre"
          value={fullName}
        />
        <InfoRow
          icon={<Mail size={18} color={colors.light.text.secondary} />}
          label="Correo"
          value={user.email}
        />
        {user.phone && (
          <InfoRow
            icon={<Phone size={18} color={colors.light.text.secondary} />}
            label="Teléfono"
            value={user.phone}
          />
        )}

        {/* Calificación interactiva para admins */}
        {isAdmin && onRate && (
          <View style={styles.ratingSection}>
            <View style={styles.ratingSectionHeader}>
              <Text style={styles.ratingSectionTitle}>Calificar jugador</Text>
              {ratingLoading && (
                <ActivityIndicator size="small" color={colors.brand.primary} />
              )}
            </View>

            <View style={styles.ratingStarsContainer}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Pressable
                  key={star}
                  style={styles.ratingStarButton}
                  onPress={() => handleRatePress(star)}
                  disabled={ratingLoading}
                >
                  <Star
                    size={32}
                    color={
                      star <= selectedRating
                        ? colors.semantic.warning.main
                        : colors.light.border.light
                    }
                    fill={
                      star <= selectedRating
                        ? colors.semantic.warning.main
                        : "transparent"
                    }
                  />
                </Pressable>
              ))}
            </View>

            {selectedRating > 0 && (
              <Text style={styles.ratingDescription}>
                {ratingLabels[selectedRating - 1]}
              </Text>
            )}
          </View>
        )}
      </View>
    </Card>
  );
}

// ============================================================================
// Price Info Card Component
// ============================================================================
interface PriceInfoCardProps {
  pricePerHour: number;
  paymentMethod?: string | null;
}

export function PriceInfoCard({
  pricePerHour,
  paymentMethod,
}: PriceInfoCardProps) {
  const formattedPrice = `₡${pricePerHour.toLocaleString("es-CR")}`;

  return (
    <Card style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing[2] }}>
          <Wallet size={18} color={colors.light.text.primary} />
          <Text style={styles.cardTitle}>Información de Pago</Text>
        </View>
      </View>

      <View style={styles.cardContent}>
        <View style={styles.priceDisplayContainer}>
          <View style={styles.priceMainInfo}>
            <Text style={styles.priceLabel}>Precio por hora</Text>
            <Text style={styles.priceValue}>{formattedPrice}</Text>
          </View>
          {paymentMethod && (
            <View style={styles.paymentMethodInfo}>
              <Text style={styles.priceLabel}>Método de pago</Text>
              <Text style={styles.paymentMethod}>{paymentMethod}</Text>
            </View>
          )}
        </View>
      </View>
    </Card>
  );
}

// ============================================================================
// Comment Info Card Component
// ============================================================================
interface CommentInfoCardProps {
  comment?: string | null;
}

export function CommentInfoCard({ comment }: CommentInfoCardProps) {
  if (!comment) return null;

  return (
    <Card style={styles.card}>
      <View style={styles.cardHeader}>
        <MessageCircle size={20} color={colors.brand.primary} />
        <Text style={styles.cardTitle}>Comentario</Text>
      </View>

      <View style={styles.cardContent}>
        <Text style={styles.commentText}>{comment}</Text>
      </View>
    </Card>
  );
}

// ============================================================================
// Challenge Info Card Component
// ============================================================================
interface ChallengeInfoCardProps {
  challenge: Challenge;
  creatorName: string;
}

export function ChallengeInfoCard({
  challenge,
  creatorName,
}: ChallengeInfoCardProps) {
  return (
    <Card style={styles.challengeCard}>
      <View style={styles.cardHeader}>
        <Trophy size={20} color={colors.semantic.warning.main} />
        <Text style={styles.cardTitle}>Busca Rival</Text>
      </View>

      <View style={styles.cardContent}>
        <View style={styles.challengeBanner}>
          <Users size={18} color={colors.semantic.warning.dark} />
          <Text style={styles.challengeText}>
            {creatorName} busca rival para este partido
          </Text>
        </View>

        {challenge.message && (
          <View style={styles.messageBox}>
            <Text style={styles.messageLabel}>Mensaje:</Text>
            <Text style={styles.messageText}>{challenge.message}</Text>
          </View>
        )}

        <InfoRow
          icon={<Users size={18} color={colors.light.text.secondary} />}
          label="Jugadores máximos"
          value={challenge.maxPlayers.toString()}
        />

        {challenge.confirmedPlayers !== null && (
          <InfoRow
            icon={<Users size={18} color={colors.light.text.secondary} />}
            label="Jugadores confirmados"
            value={challenge.confirmedPlayers?.toString() || "0"}
          />
        )}
      </View>
    </Card>
  );
}

// ============================================================================
// Action Buttons Component
// ============================================================================
interface ActionButtonsProps {
  userRole: "admin" | "player";
  status: ReservationStatus;
  onAccept?: () => void;
  onReject?: () => void;
  onCancel?: () => void;
  onMessage?: () => void;
  onChangeStatus?: () => void;
  onChangePayment?: () => void;
  loading?: boolean;
}

export function ActionButtons({
  userRole,
  status,
  onAccept,
  onReject,
  onCancel,
  onMessage,
  onChangeStatus,
  onChangePayment,
  loading = false,
}: ActionButtonsProps) {
  const isPending = status === ReservationStatus.PENDING;
  const canCancel =
    status === ReservationStatus.PENDING ||
    status === ReservationStatus.ACCEPTED;

  return (
    <View style={styles.actionsContainer}>
      {/* Admin Actions */}
      {userRole === "admin" && (
        <>
          {isPending && (
            <View style={styles.adminActionsRow}>
              <View style={styles.adminButton}>
                <Button onPress={onAccept} disabled={loading}>
                  <View style={styles.buttonContent}>
                    <CheckCircle size={18} color="***REMOVED***ffffff" />
                    <Text style={styles.buttonText}>Aceptar</Text>
                  </View>
                </Button>
              </View>

              <View style={styles.adminButton}>
                <Button onPress={onReject} variant="outline" disabled={loading}>
                  <View style={styles.buttonContent}>
                    <XCircle size={18} color={colors.semantic.error.main} />
                    <Text style={[styles.buttonText, styles.buttonTextOutline]}>
                      Rechazar
                    </Text>
                  </View>
                </Button>
              </View>
            </View>
          )}

          {!isPending && (
            <>
              <Button onPress={onChangeStatus} variant="outline">
                Cambiar Estado
              </Button>
              <Button onPress={onChangePayment} variant="outline">
                Actualizar Pago
              </Button>
            </>
          )}
        </>
      )}

      {/* Player Actions */}
      {userRole === "player" && canCancel && (
        <Button onPress={onCancel} variant="outline" disabled={loading}>
          {loading ? "Cancelando..." : "Cancelar Reserva"}
        </Button>
      )}

      {/* Message Button (both roles) */}
      <Button onPress={onMessage} variant="outline">
        <View style={styles.buttonContent}>
          <MessageSquare size={18} color={colors.brand.primary} />
          <Text style={[styles.buttonText, styles.buttonTextSecondary]}>
            Enviar Mensaje
          </Text>
        </View>
      </Button>
    </View>
  );
}

// ============================================================================
// Needs Rival Badge Component
// ============================================================================
interface NeedsRivalBadgeProps {
  needsRival: YesNo | string | null;
}

export function NeedsRivalBadge({ needsRival }: NeedsRivalBadgeProps) {
  if (needsRival !== YesNo.YES && needsRival !== "SI") {
    return null;
  }

  return (
    <View style={styles.needsRivalContainer}>
      <View style={styles.needsRivalBadge}>
        <Users size={18} color={colors.semantic.warning.dark} />
        <Text style={styles.needsRivalText}>Busca rival para este partido</Text>
      </View>
    </View>
  );
}

// ============================================================================
// Rate Player Modal Component
// ============================================================================
interface RatePlayerModalProps {
  visible: boolean;
  playerName: string;
  onClose: () => void;
  onRate: (rating: number) => void;
  loading?: boolean;
}

export function RatePlayerModal({
  visible,
  playerName,
  onClose,
  onRate,
  loading = false,
}: RatePlayerModalProps) {
  const [selectedRating, setSelectedRating] = React.useState(0);

  const ratingLabels = ["Muy malo", "Malo", "Regular", "Bueno", "Excelente"];

  const handleRate = () => {
    if (selectedRating > 0) {
      onRate(selectedRating);
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Star size={20} color={colors.brand.primary} />
        <Text style={styles.cardTitle}>Calificar Jugador</Text>
      </View>

      <View style={styles.cardContent}>
        <Text style={styles.infoValue}>
          Califica la experiencia con {playerName}
        </Text>

        <View style={styles.ratingStarsContainer}>
          {[1, 2, 3, 4, 5].map((star) => (
            <View key={star} style={styles.ratingStarButton}>
              <Star
                size={32}
                color={
                  star <= selectedRating
                    ? colors.semantic.warning.main
                    : colors.light.border.light
                }
                fill={
                  star <= selectedRating
                    ? colors.semantic.warning.main
                    : "transparent"
                }
                onPress={() => setSelectedRating(star)}
              />
            </View>
          ))}
        </View>

        {selectedRating > 0 && (
          <Text style={styles.ratingDescription}>
            {ratingLabels[selectedRating - 1]}
          </Text>
        )}

        <View style={styles.adminActionsRow}>
          <Button onPress={onClose} variant="outline" disabled={loading}>
            Cancelar
          </Button>
          <Button
            onPress={handleRate}
            variant="primary"
            disabled={selectedRating === 0 || loading}
          >
            {loading ? "Guardando..." : "Calificar"}
          </Button>
        </View>
      </View>
    </View>
  );
}

// ============================================================================
// Helper Components
// ============================================================================
interface InfoRowProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

function InfoRow({ icon, label, value }: InfoRowProps) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoRowLeft}>
        {icon}
        <Text style={styles.infoLabel}>{label}</Text>
      </View>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

// ============================================================================
// Styles
// ============================================================================
const styles = StyleSheet.create({
  // Status
  statusContainer: {
    alignItems: "center",
    marginBottom: spacing[4],
  },

  // Card
  card: {
    padding: spacing[4],
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    marginBottom: spacing[3],
  },
  cardTitle: {
    ...typography.variants.label,
    color: colors.light.text.primary,
    fontWeight: typography.fontWeight.semibold,
  },
  cardContent: {
    gap: spacing[3],
  },

  // Date Time Display
  dateTimeDisplay: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    padding: spacing[4],
    backgroundColor: colors.light.background.secondary,
    borderRadius: spacing.radius.lg,
  },
  dateBlock: {
    alignItems: "center",
    gap: spacing[1],
    flex: 1,
  },
  dayNumber: {
    fontSize: 42,
    fontWeight: typography.fontWeight.extrabold,
    color: colors.brand.primary,
    lineHeight: 42,
  },
  monthName: {
    ...typography.variants.labelSmall,
    color: colors.light.text.secondary,
    textTransform: "uppercase",
    fontWeight: typography.fontWeight.semibold,
  },
  yearText: {
    ...typography.variants.caption,
    color: colors.light.text.tertiary,
  },
  dayName: {
    ...typography.variants.bodySmall,
    color: colors.light.text.primary,
    fontWeight: typography.fontWeight.medium,
    textTransform: "capitalize",
  },
  timeDivider: {
    width: 1,
    height: 80,
    backgroundColor: colors.light.border.light,
    marginHorizontal: spacing[3],
  },
  timeBlock: {
    alignItems: "center",
    gap: spacing[2],
    flex: 1,
  },
  timeText: {
    ...typography.variants.h3,
    color: colors.light.text.primary,
    fontWeight: typography.fontWeight.bold,
  },

  // Court
  courtHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing[2],
  },
  courtName: {
    ...typography.variants.h4,
    color: colors.light.text.primary,
    flex: 1,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1],
    backgroundColor: colors.semantic.warning.bg,
    borderRadius: spacing.radius.sm,
  },
  ratingText: {
    ...typography.variants.labelSmall,
    color: colors.semantic.warning.dark,
    fontWeight: typography.fontWeight.semibold,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  locationText: {
    ...typography.variants.bodySmall,
    color: colors.light.text.secondary,
    flex: 1,
  },

  // Map Button
  mapButtonContainer: {
    marginTop: spacing[4],
    paddingTop: spacing[4],
    borderTopWidth: 1,
    borderTopColor: colors.light.border.light,
  },
  mapButtonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[2],
  },
  mapButtonText: {
    ...typography.variants.label,
    color: colors.brand.primary,
    fontWeight: typography.fontWeight.semibold,
  },

  // Info Row
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing[2],
  },
  infoRowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    flex: 1,
  },
  infoLabel: {
    ...typography.variants.bodySmall,
    color: colors.light.text.secondary,
  },
  infoValue: {
    ...typography.variants.bodySmall,
    color: colors.light.text.primary,
    fontWeight: typography.fontWeight.medium,
    textAlign: "right",
    flex: 1,
  },

  // Price
  priceContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  priceDisplayContainer: {
    width: "100%",
    gap: spacing[3],
  },
  priceMainInfo: {
    alignItems: "center",
  },
  priceLabel: {
    ...typography.variants.caption,
    color: colors.light.text.secondary,
    marginBottom: spacing[1],
  },
  priceValue: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.extrabold,
    color: colors.brand.primary,
  },
  paymentMethodInfo: {
    alignItems: "center",
    paddingTop: spacing[3],
    borderTopWidth: 1,
    borderTopColor: colors.light.border.light,
  },
  paymentMethod: {
    ...typography.variants.body,
    color: colors.light.text.primary,
    fontWeight: typography.fontWeight.medium,
  },

  // Comment
  commentText: {
    ...typography.variants.body,
    color: colors.light.text.primary,
    lineHeight: typography.fontSize.base * 1.5,
  },

  // Challenge
  challengeCard: {
    padding: spacing[4],
    backgroundColor: colors.semantic.warning.bg,
    borderWidth: 1,
    borderColor: colors.semantic.warning.light,
  },
  challengeBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    padding: spacing[3],
    backgroundColor: colors.semantic.warning.light,
    borderRadius: spacing.radius.md,
  },
  challengeText: {
    ...typography.variants.bodySmall,
    color: colors.semantic.warning.dark,
    fontWeight: typography.fontWeight.semibold,
    flex: 1,
  },
  messageBox: {
    padding: spacing[3],
    backgroundColor: colors.light.background.secondary,
    borderRadius: spacing.radius.md,
  },
  messageLabel: {
    ...typography.variants.labelSmall,
    color: colors.light.text.secondary,
    marginBottom: spacing[1],
  },
  messageText: {
    ...typography.variants.body,
    color: colors.light.text.primary,
  },

  // Actions
  actionsContainer: {
    gap: spacing[3],
    marginTop: spacing[4],
  },
  adminActionsRow: {
    flexDirection: "row",
    gap: spacing[3],
  },
  adminButton: {
    flex: 1,
  },
  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[2],
  },
  buttonText: {
    ...typography.variants.labelSmall,
    color: "***REMOVED***ffffff",
    fontWeight: typography.fontWeight.semibold,
  },
  buttonTextOutline: {
    color: colors.semantic.error.main,
  },
  buttonTextSecondary: {
    color: colors.brand.primary,
  },

  // Needs Rival Badge
  needsRivalContainer: {
    marginBottom: spacing[4],
  },
  needsRivalBadge: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[2],
    padding: spacing[3],
    backgroundColor: colors.semantic.warning.bg,
    borderWidth: 1,
    borderColor: colors.semantic.warning.light,
    borderRadius: spacing.radius.md,
  },
  needsRivalText: {
    ...typography.variants.bodySmall,
    color: colors.semantic.warning.dark,
    fontWeight: typography.fontWeight.semibold,
  },

  // Rating Stars
  ratingStarsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: spacing[2],
    marginVertical: spacing[3],
  },
  ratingStarButton: {
    padding: spacing[1],
  },
  ratingDescription: {
    ...typography.variants.bodySmall,
    color: colors.light.text.secondary,
    textAlign: "center",
    marginTop: spacing[2],
  },
  ratingSection: {
    marginTop: spacing[4],
    paddingTop: spacing[4],
    borderTopWidth: 1,
    borderTopColor: colors.light.border.light,
  },
  ratingSectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing[2],
  },
  ratingSectionTitle: {
    ...typography.variants.label,
    color: colors.light.text.primary,
    fontWeight: typography.fontWeight.semibold,
  },
});
