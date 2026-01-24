/**
 * Reservation Detail Components
 * Componentes modulares para mostrar los detalles de una reservación
 */

import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  Pressable,
  Linking,
} from "react-native";
import {
  Calendar,
  Clock,
  MapPin,
  Phone,
  DollarSign,
  Mail,
  MessageCircle,
  Users,
} from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import type { Court } from "@/types/entities/court.entity";
import type { User } from "@/types/entities/user.entity";
import type { Sport } from "@/types/entities/sport.entity";
import type { ReservationStatus } from "@/types/enums/ReservationStatus";

// ====================================
// Helpers
// ====================================

const statusConfig: Record<
  ReservationStatus,
  { label: string; variant: "pending" | "accepted" | "rejected" | "completed" }
> = {
  PENDIENTE: { label: "Pendiente", variant: "pending" },
  ACEPTADA: { label: "Confirmada", variant: "accepted" },
  RECHAZADA: { label: "Rechazada", variant: "rejected" },
  CANCELADA: { label: "Cancelada", variant: "rejected" },
  PAGADA: { label: "Pagada", variant: "completed" },
};

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatTime(timeString: string): string {
  // Formato HH:mm:ss -> HH:mm
  return timeString.substring(0, 5);
}

function formatPrice(cents: number): string {
  return new Intl.NumberFormat("es-CR", {
    style: "currency",
    currency: "CRC",
    minimumFractionDigits: 0,
  }).format(cents);
}

function getUserInitials(firstName: string, lastName?: string | null): string {
  const first = firstName.charAt(0).toUpperCase();
  const last = lastName ? lastName.charAt(0).toUpperCase() : "";
  return `${first}${last}`;
}

// ====================================
// ReservationStatusCard Component
// ====================================

interface ReservationStatusCardProps {
  status: ReservationStatus;
  createdAt?: string | null;
}

export function ReservationStatusCard({
  status,
  createdAt,
}: ReservationStatusCardProps) {
  const config = statusConfig[status] || {
    label: status,
    variant: "pending" as const,
  };

  return (
    <Card style={styles.statusCard}>
      <View style={styles.statusHeader}>
        <Text style={styles.statusLabel}>Estado de la reservación</Text>
        <Badge variant={config.variant} size="lg">
          {config.label}
        </Badge>
      </View>
      {createdAt && (
        <Text style={styles.statusDate}>Creada el {formatDate(createdAt)}</Text>
      )}
    </Card>
  );
}

// ====================================
// ReservationDateTimeCard Component
// ====================================

interface ReservationDateTimeCardProps {
  date: string;
  startTime: string;
  endTime: string;
}

export function ReservationDateTimeCard({
  date,
  startTime,
  endTime,
}: ReservationDateTimeCardProps) {
  return (
    <Card style={styles.infoCard}>
      <Text style={styles.cardTitle}>Fecha y Hora</Text>

      <View style={styles.infoRow}>
        <Calendar size={20} color={colors.brand.primary} />
        <View style={styles.infoTextContainer}>
          <Text style={styles.infoLabel}>Fecha</Text>
          <Text style={styles.infoValue}>{formatDate(date)}</Text>
        </View>
      </View>

      <View style={styles.infoRow}>
        <Clock size={20} color={colors.brand.primary} />
        <View style={styles.infoTextContainer}>
          <Text style={styles.infoLabel}>Horario</Text>
          <Text style={styles.infoValue}>
            {formatTime(startTime)} - {formatTime(endTime)}
          </Text>
        </View>
      </View>
    </Card>
  );
}

// ====================================
// ReservationCourtCard Component
// ====================================

interface ReservationCourtCardProps {
  court: Court;
  sport: Sport;
}

export function ReservationCourtCard({
  court,
  sport,
}: ReservationCourtCardProps) {
  const handleCallPress = () => {
    const phoneNumber = `${court.countryCode}${court.phone}`;
    Linking.openURL(`tel:${phoneNumber}`);
  };

  const handleLocationPress = () => {
    const url = `https://maps.google.com/?q=${court.latitude},${court.longitude}`;
    Linking.openURL(url);
  };

  return (
    <Card style={styles.infoCard}>
      <Text style={styles.cardTitle}>Cancha</Text>

      <View style={styles.courtHeader}>
        <View style={styles.courtInfo}>
          <Text style={styles.courtName}>{court.name}</Text>
          <Badge variant="accepted" size="sm">
            {sport.name}
          </Badge>
        </View>
      </View>

      {court.description && (
        <Text style={styles.courtDescription}>{court.description}</Text>
      )}

      <View style={styles.infoRow}>
        <MapPin size={20} color={colors.brand.primary} />
        <Pressable
          style={styles.infoTextContainer}
          onPress={handleLocationPress}
        >
          <Text style={styles.infoLabel}>Ubicación</Text>
          <Text style={[styles.infoValue, styles.linkText]}>
            {court.address}
          </Text>
        </Pressable>
      </View>

      <View style={styles.infoRow}>
        <Phone size={20} color={colors.brand.primary} />
        <Pressable style={styles.infoTextContainer} onPress={handleCallPress}>
          <Text style={styles.infoLabel}>Teléfono</Text>
          <Text style={[styles.infoValue, styles.linkText]}>
            {court.countryCode} {court.phone}
          </Text>
        </Pressable>
      </View>

      <View style={styles.infoRow}>
        <DollarSign size={20} color={colors.brand.primary} />
        <View style={styles.infoTextContainer}>
          <Text style={styles.infoLabel}>Precio por hora</Text>
          <Text style={styles.infoValue}>
            {formatPrice(court.pricePerHour)}
          </Text>
        </View>
      </View>
    </Card>
  );
}

// ====================================
// ReservationUserCard Component
// ====================================

interface ReservationUserCardProps {
  user: User;
}

export function ReservationUserCard({ user }: ReservationUserCardProps) {
  const initials = getUserInitials(user.firstName, user.lastName);
  const fullName = user.lastName
    ? `${user.firstName} ${user.lastName}`
    : user.firstName;

  const handleCallPress = () => {
    if (user.phone && user.countryCode) {
      const phoneNumber = `${user.countryCode}${user.phone}`;
      Linking.openURL(`tel:${phoneNumber}`);
    }
  };

  const handleEmailPress = () => {
    Linking.openURL(`mailto:${user.email}`);
  };

  return (
    <Card style={styles.infoCard}>
      <Text style={styles.cardTitle}>Reservado por</Text>

      <View style={styles.userHeader}>
        {user.profilePicture ? (
          <Image
            source={{ uri: user.profilePicture }}
            style={styles.userAvatar}
          />
        ) : (
          <View style={styles.userAvatarPlaceholder}>
            <Text style={styles.userAvatarText}>{initials}</Text>
          </View>
        )}
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{fullName}</Text>
          {user.phone && (
            <Text style={styles.userDetail}>
              {user.countryCode} {user.phone}
            </Text>
          )}
        </View>
      </View>

      <View style={styles.infoRow}>
        <Mail size={20} color={colors.brand.primary} />
        <Pressable style={styles.infoTextContainer} onPress={handleEmailPress}>
          <Text style={styles.infoLabel}>Email</Text>
          <Text style={[styles.infoValue, styles.linkText]}>{user.email}</Text>
        </Pressable>
      </View>

      {user.phone && user.countryCode && (
        <View style={styles.infoRow}>
          <Phone size={20} color={colors.brand.primary} />
          <Pressable style={styles.infoTextContainer} onPress={handleCallPress}>
            <Text style={styles.infoLabel}>Teléfono</Text>
            <Text style={[styles.infoValue, styles.linkText]}>
              {user.countryCode} {user.phone}
            </Text>
          </Pressable>
        </View>
      )}
    </Card>
  );
}

// ====================================
// ReservationPriceCard Component
// ====================================

interface ReservationPriceCardProps {
  pricePerHour: number;
  payment?: number | null;
}

export function ReservationPriceCard({
  pricePerHour,
  payment,
}: ReservationPriceCardProps) {
  return (
    <Card style={styles.priceCard}>
      <Text style={styles.cardTitle}>Información de Pago</Text>

      <View style={styles.priceRow}>
        <Text style={styles.priceLabel}>Precio por hora</Text>
        <Text style={styles.priceValue}>{formatPrice(pricePerHour)}</Text>
      </View>

      {payment !== null && payment !== undefined && (
        <>
          <View style={styles.priceDivider} />
          <View style={styles.priceRow}>
            <Text style={styles.priceLabelTotal}>Total pagado</Text>
            <Text style={styles.priceValueTotal}>{formatPrice(payment)}</Text>
          </View>
        </>
      )}
    </Card>
  );
}

// ====================================
// ReservationCommentCard Component
// ====================================

interface ReservationCommentCardProps {
  comment?: string | null;
}

export function ReservationCommentCard({
  comment,
}: ReservationCommentCardProps) {
  if (!comment) return null;

  return (
    <Card style={styles.infoCard}>
      <View style={styles.commentHeader}>
        <MessageCircle size={20} color={colors.brand.primary} />
        <Text style={styles.cardTitle}>Comentarios</Text>
      </View>
      <Text style={styles.commentText}>{comment}</Text>
    </Card>
  );
}

// ====================================
// ReservationNeedsRivalBadge Component
// ====================================

interface ReservationNeedsRivalBadgeProps {
  needsOpponent: "SI" | "NO";
}

export function ReservationNeedsRivalBadge({
  needsOpponent,
}: ReservationNeedsRivalBadgeProps) {
  if (needsOpponent === "NO") return null;

  return (
    <Card style={styles.rivalCard}>
      <View style={styles.rivalContent}>
        <Users size={24} color={colors.brand.primary} />
        <Text style={styles.rivalText}>Esta reservación busca rival</Text>
      </View>
    </Card>
  );
}

// ====================================
// Styles
// ====================================

const styles = StyleSheet.create({
  // Status Card
  statusCard: {
    padding: spacing[4],
    backgroundColor: colors.light.surface.primary,
  },
  statusHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing[2],
  },
  statusLabel: {
    ...typography.variants.label,
    color: colors.light.text.secondary,
  },
  statusDate: {
    ...typography.variants.bodySmall,
    color: colors.light.text.tertiary,
  },

  // Info Cards
  infoCard: {
    padding: spacing[4],
    gap: spacing[3],
    backgroundColor: colors.light.surface.primary,
  },
  cardTitle: {
    ...typography.variants.label,
    color: colors.light.text.primary,
    fontWeight: typography.fontWeight.semibold,
    marginBottom: spacing[1],
  },
  infoRow: {
    flexDirection: "row",
    gap: spacing[3],
    alignItems: "flex-start",
  },
  infoTextContainer: {
    flex: 1,
  },
  infoLabel: {
    ...typography.variants.caption,
    color: colors.light.text.secondary,
    marginBottom: spacing[0.5],
  },
  infoValue: {
    ...typography.variants.body,
    color: colors.light.text.primary,
  },
  linkText: {
    color: colors.brand.primary,
    textDecorationLine: "underline",
  },

  // Court Card
  courtHeader: {
    marginBottom: spacing[2],
  },
  courtInfo: {
    gap: spacing[2],
  },
  courtName: {
    ...typography.variants.h3,
    color: colors.light.text.primary,
  },
  courtDescription: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    marginBottom: spacing[2],
  },

  // User Card
  userHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    marginBottom: spacing[3],
  },
  userAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  userAvatarPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.brand.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  userAvatarText: {
    ...typography.variants.h3,
    color: colors.light.surface.primary,
    fontWeight: typography.fontWeight.bold,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    ...typography.variants.h3,
    color: colors.light.text.primary,
    marginBottom: spacing[0.5],
  },
  userDetail: {
    ...typography.variants.bodySmall,
    color: colors.light.text.secondary,
  },

  // Price Card
  priceCard: {
    padding: spacing[4],
    backgroundColor: colors.light.surface.primary,
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing[2],
  },
  priceLabel: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
  },
  priceValue: {
    ...typography.variants.body,
    color: colors.light.text.primary,
    fontWeight: typography.fontWeight.medium,
  },
  priceDivider: {
    height: 1,
    backgroundColor: colors.light.border.medium,
    marginVertical: spacing[2],
  },
  priceLabelTotal: {
    ...typography.variants.label,
    color: colors.light.text.primary,
    fontWeight: typography.fontWeight.semibold,
  },
  priceValueTotal: {
    ...typography.variants.h3,
    color: colors.brand.primary,
    fontWeight: typography.fontWeight.bold,
  },

  // Comment Card
  commentHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    marginBottom: spacing[2],
  },
  commentText: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    lineHeight: 22,
  },

  // Rival Badge
  rivalCard: {
    padding: spacing[4],
    backgroundColor: colors.light.background.secondary,
    borderWidth: 1,
    borderColor: colors.brand.primary,
  },
  rivalContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
  },
  rivalText: {
    ...typography.variants.label,
    color: colors.brand.primary,
    fontWeight: typography.fontWeight.semibold,
    flex: 1,
  },
});
