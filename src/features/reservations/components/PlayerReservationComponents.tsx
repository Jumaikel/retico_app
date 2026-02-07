/**
 * Player Reservation Components
 * Componentes específicos para reservaciones del jugador
 */

import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import {
  Calendar,
  Clock,
  Plus,
  ChevronRight,
  AlertCircle,
  Check,
  Search,
} from "lucide-react-native";
import {
  colors,
  spacing,
  typography,
  shadows,
  gradients,
} from "@/styles/theme";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import type {
  PlayerReservationListItem,
  ReservationStatus,
} from "../types/player-reservation.types";

// ============ Status Badge ============
const statusConfig: Record<
  ReservationStatus,
  { label: string; variant: "success" | "warning" | "info" | "neutral" }
> = {
  confirmed: { label: "Confirmada", variant: "success" },
  pending: { label: "Pendiente", variant: "warning" },
  completed: { label: "Completada", variant: "info" },
  cancelled: { label: "Cancelada", variant: "neutral" },
};

export function ReservationStatusBadge({
  status,
}: {
  status: ReservationStatus;
}) {
  const config = statusConfig[status];
  return (
    <Badge variant={config.variant} size="md">
      {config.label}
    </Badge>
  );
}

// ============ Reservation Card ============
interface PlayerReservationCardProps {
  reservation: PlayerReservationListItem;
  onPress: () => void;
}

export function PlayerReservationCard({
  reservation,
  onPress,
}: PlayerReservationCardProps) {
  const formattedDate = new Date(reservation.dateISO).toLocaleDateString(
    "es-ES",
    {
      weekday: "short",
      day: "numeric",
      month: "short",
    },
  );

  const formattedPrice = new Intl.NumberFormat("es-CR", {
    style: "currency",
    currency: "CRC",
    minimumFractionDigits: 0,
  }).format(reservation.totalPaidCents / 100);

  return (
    <Pressable onPress={onPress}>
      <Card style={cardStyles.container}>
        <View style={cardStyles.header}>
          <View style={cardStyles.sportBadge}>
            <Text style={cardStyles.sportText}>{reservation.sportName}</Text>
          </View>
          <ReservationStatusBadge status={reservation.status} />
        </View>

        <Text style={cardStyles.courtName}>{reservation.courtName}</Text>

        <View style={cardStyles.infoRow}>
          <View style={cardStyles.infoItem}>
            <Calendar size={16} color={colors.light.text.secondary} />
            <Text style={cardStyles.infoText}>{formattedDate}</Text>
          </View>
          <View style={cardStyles.infoItem}>
            <Clock size={16} color={colors.light.text.secondary} />
            <Text style={cardStyles.infoText}>
              {reservation.startTime} - {reservation.endTime}
            </Text>
          </View>
        </View>

        <View style={cardStyles.footer}>
          <Text style={cardStyles.price}>{formattedPrice}</Text>
          {reservation.needsRival && (
            <View style={cardStyles.rivalBadge}>
              <Search size={12} color={colors.semantic.warning.dark} />
              <Text style={cardStyles.rivalText}>
                {reservation.interestedTeamsCount || 0} interesados
              </Text>
            </View>
          )}
        </View>
      </Card>
    </Pressable>
  );
}

const cardStyles = StyleSheet.create({
  container: {
    padding: spacing[4],
    marginBottom: spacing[3],
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing[3],
  },
  sportBadge: {
    backgroundColor: colors.semantic.info.bg,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    borderRadius: 999,
  },
  sportText: {
    fontSize: typography.fontSize.xs,
    fontWeight: "600",
    color: colors.brand.primary,
  },
  courtName: {
    fontSize: typography.fontSize.lg,
    fontWeight: "700",
    color: colors.light.text.primary,
    marginBottom: spacing[3],
  },
  infoRow: {
    flexDirection: "row",
    gap: spacing[4],
    marginBottom: spacing[3],
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  infoText: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: spacing[3],
    borderTopWidth: 1,
    borderTopColor: colors.light.border.light,
  },
  price: {
    fontSize: typography.fontSize.lg,
    fontWeight: "700",
    color: colors.brand.primary,
  },
  rivalBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
    backgroundColor: colors.semantic.warning.bg,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    borderRadius: 999,
  },
  rivalText: {
    fontSize: typography.fontSize.xs,
    fontWeight: "500",
    color: colors.semantic.warning.dark,
  },
});

// ============ New Reservation CTA Card ============
interface NewReservationCtaCardProps {
  onPress: () => void;
}

export function NewReservationCtaCard({ onPress }: NewReservationCtaCardProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        ctaStyles.pressable,
        pressed && ctaStyles.pressed,
      ]}
    >
      <LinearGradient
        colors={gradients.primary.colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={ctaStyles.gradient}
      >
        <View style={ctaStyles.content}>
          <View style={ctaStyles.iconContainer}>
            <Calendar size={24} color={colors.light.text.onPrimary} />
          </View>
          <View style={ctaStyles.textContainer}>
            <Text style={ctaStyles.title}>Nueva Reserva</Text>
            <Text style={ctaStyles.subtitle}>Reserva tu cancha favorita</Text>
          </View>
          <View style={ctaStyles.iconBox}>
            <Plus size={24} color={colors.brand.primary} />
          </View>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

const ctaStyles = StyleSheet.create({
  pressable: {
    borderRadius: spacing[6],
    overflow: "hidden",
    marginBottom: spacing[4],
  },
  pressed: {
    opacity: 0.9,
  },
  gradient: {
    borderRadius: spacing[6],
    ...shadows.sm,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing[4],
    paddingHorizontal: spacing[4],
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: spacing[2],
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing[3],
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: typography.fontSize.lg,
    fontWeight: "700",
    color: colors.light.text.onPrimary,
  },
  subtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.onPrimary,
    marginTop: 2,
    opacity: 0.9,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "***REMOVED***ffffff",
    alignItems: "center",
    justifyContent: "center",
  },
});

// ============ Reservation Info Row ============
interface ReservationInfoRowProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  iconBgColor?: string;
}

export function ReservationInfoRow({
  icon,
  label,
  value,
  iconBgColor = colors.semantic.info.bg,
}: ReservationInfoRowProps) {
  return (
    <View style={infoRowStyles.container}>
      <View style={[infoRowStyles.iconBox, { backgroundColor: iconBgColor }]}>
        {icon}
      </View>
      <View style={infoRowStyles.content}>
        <Text style={infoRowStyles.label}>{label}</Text>
        <Text style={infoRowStyles.value}>{value}</Text>
      </View>
    </View>
  );
}

const infoRowStyles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: spacing[2],
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
  },
  label: {
    fontSize: typography.fontSize.xs,
    color: colors.light.text.secondary,
    fontWeight: "500",
  },
  value: {
    fontSize: typography.fontSize.base,
    fontWeight: "600",
    color: colors.light.text.primary,
    marginTop: spacing[1],
  },
});

// ============ Booking Code Card ============
interface BookingCodeCardProps {
  code: string;
  description?: string;
}

export function BookingCodeCard({
  code,
  description = "Presenta este código en la cancha al momento de tu llegada",
}: BookingCodeCardProps) {
  return (
    <LinearGradient
      colors={[colors.brand.primary, colors.brand.primaryLight]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={codeStyles.container}
    >
      <Text style={codeStyles.label}>Código de reserva</Text>
      <Text style={codeStyles.code}>{code}</Text>
      <Text style={codeStyles.description}>{description}</Text>
    </LinearGradient>
  );
}

const codeStyles = StyleSheet.create({
  container: {
    borderRadius: spacing[6],
    padding: spacing[4],
    overflow: "hidden",
    marginBottom: spacing[4],
  },
  label: {
    fontSize: typography.fontSize.sm,
    color: "white",
    opacity: 0.9,
    marginBottom: spacing[2],
  },
  code: {
    fontSize: 32,
    fontWeight: "700",
    color: "white",
    letterSpacing: 2,
    marginBottom: spacing[3],
  },
  description: {
    fontSize: typography.fontSize.xs,
    color: "white",
    opacity: 0.75,
  },
});

// ============ Cancellation Policy Card ============
interface CancellationPolicyCardProps {
  freeCancelHours?: number;
  lateCancelFeePercent?: number;
}

export function CancellationPolicyCard({
  freeCancelHours = 24,
  lateCancelFeePercent = 50,
}: CancellationPolicyCardProps) {
  return (
    <View style={policyStyles.container}>
      <View style={policyStyles.headerRow}>
        <AlertCircle size={16} color={colors.semantic.warning.dark} />
        <Text style={policyStyles.title}>Política de cancelación</Text>
      </View>
      <Text style={policyStyles.description}>
        Puedes cancelar hasta {freeCancelHours} horas antes sin costo.
        Cancelaciones con menos de {freeCancelHours} horas tienen un cargo del{" "}
        {lateCancelFeePercent}%.
      </Text>
    </View>
  );
}

const policyStyles = StyleSheet.create({
  container: {
    backgroundColor: colors.semantic.warning.bg,
    borderWidth: 1,
    borderColor: colors.semantic.warning.light,
    borderRadius: spacing[6],
    padding: spacing[4],
    marginBottom: spacing[4],
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing[2],
    marginBottom: spacing[2],
  },
  title: {
    fontSize: typography.fontSize.sm,
    fontWeight: "700",
    color: colors.semantic.warning.dark,
    flex: 1,
  },
  description: {
    fontSize: typography.fontSize.xs,
    color: colors.semantic.warning.dark,
    lineHeight: 18,
  },
});

// ============ Rival Seeking Card ============
interface RivalSeekingCardProps {
  interestedTeamsCount?: number;
  onViewApplications?: () => void;
}

export function RivalSeekingCard({
  interestedTeamsCount = 0,
  onViewApplications,
}: RivalSeekingCardProps) {
  return (
    <Card style={rivalStyles.card}>
      <View style={rivalStyles.content}>
        <View style={rivalStyles.titleRow}>
          <Search size={14} color={colors.semantic.warning.dark} />
          <Text style={rivalStyles.title}>Buscando rival</Text>
        </View>
        <Text style={rivalStyles.subtitle}>
          Tu reserva está visible para otros equipos
        </Text>
      </View>
      {interestedTeamsCount > 0 && (
        <Text style={rivalStyles.interestedText}>
          {interestedTeamsCount} equipo{interestedTeamsCount > 1 ? "s" : ""} han
          mostrado interés
        </Text>
      )}
      <Pressable style={rivalStyles.button} onPress={onViewApplications}>
        <Text style={rivalStyles.buttonText}>Ver postulaciones</Text>
        <ChevronRight size={16} color={colors.brand.primary} />
      </Pressable>
    </Card>
  );
}

const rivalStyles = StyleSheet.create({
  card: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
    backgroundColor: colors.semantic.warning.bg,
    borderWidth: 1,
    borderColor: colors.semantic.warning.light,
    marginBottom: spacing[4],
  },
  content: {
    marginBottom: spacing[3],
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
  },
  title: {
    fontSize: typography.fontSize.sm,
    fontWeight: "600",
    color: colors.semantic.warning.dark,
  },
  subtitle: {
    fontSize: typography.fontSize.xs,
    color: colors.semantic.warning.dark,
    marginTop: spacing[1],
    opacity: 0.8,
  },
  interestedText: {
    fontSize: typography.fontSize.xs,
    fontWeight: "500",
    color: colors.semantic.warning.dark,
    marginBottom: spacing[3],
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[4],
    borderRadius: spacing[2],
    borderWidth: 1,
    borderColor: colors.brand.primary,
    gap: spacing[1],
  },
  buttonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: "600",
    color: colors.brand.primary,
  },
});

// ============ Progress Steps ============
interface ProgressStepsProps {
  currentStep: 1 | 2 | 3;
  totalSteps?: number;
}

export function ProgressSteps({
  currentStep,
  totalSteps = 3,
}: ProgressStepsProps) {
  return (
    <View style={progressStyles.container}>
      {Array.from({ length: totalSteps }, (_, i) => i + 1).map((step) => (
        <View
          key={step}
          style={[
            progressStyles.bar,
            step <= currentStep
              ? progressStyles.barActive
              : progressStyles.barInactive,
          ]}
        />
      ))}
    </View>
  );
}

const progressStyles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: spacing[2],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
  },
  bar: {
    flex: 1,
    height: 4,
    borderRadius: 9999,
  },
  barActive: {
    backgroundColor: colors.brand.primary,
  },
  barInactive: {
    backgroundColor: colors.light.border.medium,
  },
});

// ============ Opponent Checkbox ============
interface OpponentCheckboxProps {
  checked: boolean;
  onToggle: () => void;
}

export function OpponentCheckbox({ checked, onToggle }: OpponentCheckboxProps) {
  return (
    <Pressable onPress={onToggle} style={checkboxStyles.container}>
      <View
        style={[
          checkboxStyles.checkbox,
          {
            backgroundColor: checked
              ? colors.brand.primary
              : colors.light.background.primary,
            borderColor: checked
              ? colors.brand.primary
              : colors.light.border.medium,
          },
        ]}
      >
        {checked && <Check size={16} color="***REMOVED***ffffff" strokeWidth={3} />}
      </View>
      <View style={checkboxStyles.textContainer}>
        <Text style={checkboxStyles.title}>Necesito contrincante</Text>
        <Text style={checkboxStyles.subtitle}>
          Tu reserva será visible para otros jugadores
        </Text>
      </View>
    </Pressable>
  );
}

const checkboxStyles = StyleSheet.create({
  container: {
    marginBottom: spacing[4],
    padding: spacing[4],
    backgroundColor: colors.semantic.info.bg,
    borderRadius: spacing[3],
    borderWidth: 1,
    borderColor: colors.semantic.info.light,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing[3],
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing[1],
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: typography.fontSize.md,
    fontWeight: "600",
    color: colors.light.text.primary,
    marginBottom: spacing[1],
  },
  subtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
    lineHeight: 20,
  },
});
