/**
 * PlayerReservationDetailScreen
 * Detalle de una reservación del jugador
 * Conectado a Supabase via React Query
 */

import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Pressable,
  Alert,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ArrowLeft, Calendar, Clock, MapPin, Phone } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, spacing, typography } from "@/styles/theme";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ReservationStatus } from "@/types/enums/ReservationStatus";
import {
  useReservationDetail,
  useCancelReservation,
} from "../hooks/useReservations";
import { canEditReservation } from "../utils/reservationValidators";
import {
  ReservationStatusBadge,
  ReservationInfoRow,
  BookingCodeCard,
  CancellationPolicyCard,
  RivalSeekingCard,
} from "../components/PlayerReservationComponents";

export function PlayerReservationDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const reservationId = id ? parseInt(id, 10) : null;

  const {
    data: reservation,
    isLoading,
    error,
  } = useReservationDetail(reservationId);
  const cancelMutation = useCancelReservation();
  const [isCancelling, setIsCancelling] = useState(false);

  const handleCancel = () => {
    Alert.alert(
      "Cancelar Reserva",
      "¿Estás seguro de que deseas cancelar esta reserva? Esta acción no se puede deshacer.",
      [
        { text: "No", style: "cancel" },
        {
          text: "Sí, cancelar",
          style: "destructive",
          onPress: async () => {
            if (!reservationId) return;
            setIsCancelling(true);
            try {
              const success = await cancelMutation.mutateAsync(reservationId);
              if (success) {
                Alert.alert(
                  "Reserva cancelada",
                  "Tu reserva ha sido cancelada exitosamente.",
                  [{ text: "OK", onPress: () => router.back() }],
                );
              } else {
                Alert.alert(
                  "Error",
                  "No se pudo cancelar la reserva. Intenta de nuevo.",
                );
              }
            } catch {
              Alert.alert(
                "Error",
                "No se pudo cancelar la reserva. Intenta de nuevo.",
              );
            } finally {
              setIsCancelling(false);
            }
          },
        },
      ],
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={colors.brand.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (error || !reservation) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>
            {error instanceof Error
              ? error.message
              : "Reservación no encontrada"}
          </Text>
          <Button onPress={() => router.back()}>Volver</Button>
        </View>
      </SafeAreaView>
    );
  }

  const formattedDate = new Date(reservation.dateISO).toLocaleDateString(
    "es-ES",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    },
  );

  const formattedPrice = new Intl.NumberFormat("es-CR", {
    style: "currency",
    currency: "CRC",
    minimumFractionDigits: 0,
  }).format(reservation.totalPaidCents / 100);

  const canCancel =
    reservation.status === ReservationStatus.ACCEPTED || 
    reservation.status === ReservationStatus.PENDING;

  const canEdit = canEditReservation(reservation.status);

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color={colors.light.text.primary} />
        </Pressable>
        <Text style={styles.headerTitle}>Detalle de Reserva</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Status Badge */}
        <View style={styles.statusContainer}>
          <ReservationStatusBadge status={reservation.status} />
        </View>

        {/* Booking Code */}
        {reservation.bookingCode && (
          <BookingCodeCard code={reservation.bookingCode} />
        )}

        {/* Rival Seeking Card */}
        {reservation.needsRival && reservation.status !== "cancelled" && (
          <RivalSeekingCard
            interestedTeamsCount={reservation.interestedTeamsCount}
            onViewApplications={() => console.log("View applications")}
          />
        )}

        {/* Main Info Card */}
        <Card style={styles.infoCard}>
          <Text style={styles.courtName}>{reservation.courtName}</Text>
          <Text style={styles.sportName}>{reservation.sportName}</Text>

          <View style={styles.divider} />

          <View style={styles.infoRows}>
            <ReservationInfoRow
              icon={<Calendar size={20} color={colors.brand.primary} />}
              label="Fecha"
              value={formattedDate}
            />
            <View style={styles.infoRowSpacer} />
            <ReservationInfoRow
              icon={<Clock size={20} color={colors.brand.primary} />}
              label="Horario"
              value={`${reservation.startTime} - ${reservation.endTime}`}
            />
            {reservation.courtLocationText && (
              <>
                <View style={styles.infoRowSpacer} />
                <ReservationInfoRow
                  icon={<MapPin size={20} color={colors.brand.primary} />}
                  label="Ubicación"
                  value={reservation.courtLocationText}
                />
              </>
            )}
          </View>

          <View style={styles.divider} />

          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Total pagado</Text>
            <Text style={styles.priceValue}>{formattedPrice}</Text>
          </View>
        </Card>

        {/* Contact Card */}
        {reservation.contactTarget?.phone && (
          <Card style={styles.contactCard}>
            <Text style={styles.contactTitle}>Contacto de la cancha</Text>
            <View style={styles.contactRow}>
              <Phone size={20} color={colors.brand.primary} />
              <Text style={styles.contactPhone}>
                {reservation.contactTarget.phone}
              </Text>
            </View>
          </Card>
        )}

        {/* Cancellation Policy */}
        {reservation.cancellationPolicy && canCancel && (
          <CancellationPolicyCard
            freeCancelHours={reservation.cancellationPolicy.freeCancelHours}
            lateCancelFeePercent={
              reservation.cancellationPolicy.lateCancelFeePercent
            }
          />
        )}

        {/* Action Buttons */}
        {(canEdit || canCancel) && (
          <View style={styles.actionsContainer}>
            {/* Edit/Reschedule Button */}
            {canEdit && (
              <Button
                onPress={() =>
                  router.push(`/reservations/${reservationId}/edit` as any)
                }
              >
                Reprogramar
              </Button>
            )}

            {/* Cancel Button */}
            {canCancel && (
              <Button
                variant="outline"
                onPress={handleCancel}
                disabled={isCancelling || cancelMutation.isPending}
              >
                {isCancelling || cancelMutation.isPending
                  ? "Cancelando..."
                  : "Cancelar Reserva"}
              </Button>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.light.background.secondary,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    backgroundColor: colors.light.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
  },
  backButton: {
    padding: spacing[2],
    marginLeft: -spacing[2],
  },
  headerTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: "700",
    color: colors.light.text.primary,
  },
  headerSpacer: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing[4],
    paddingBottom: spacing[8],
  },
  statusContainer: {
    alignItems: "center",
    marginBottom: spacing[4],
  },
  loaderContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing[4],
    gap: spacing[4],
  },
  errorText: {
    fontSize: typography.fontSize.md,
    color: colors.semantic.error.main,
    textAlign: "center",
  },
  infoCard: {
    padding: spacing[4],
    marginBottom: spacing[4],
  },
  courtName: {
    fontSize: typography.fontSize.xl,
    fontWeight: "700",
    color: colors.light.text.primary,
    marginBottom: spacing[1],
  },
  sportName: {
    fontSize: typography.fontSize.sm,
    color: colors.brand.primary,
    fontWeight: "600",
  },
  divider: {
    height: 1,
    backgroundColor: colors.light.border.light,
    marginVertical: spacing[4],
  },
  infoRows: {
    gap: spacing[1],
  },
  infoRowSpacer: {
    height: spacing[3],
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  priceLabel: {
    fontSize: typography.fontSize.md,
    color: colors.light.text.secondary,
  },
  priceValue: {
    fontSize: typography.fontSize.xl,
    fontWeight: "700",
    color: colors.brand.primary,
  },
  contactCard: {
    padding: spacing[4],
    marginBottom: spacing[4],
  },
  contactTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: "600",
    color: colors.light.text.primary,
    marginBottom: spacing[3],
  },
  contactRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
  },
  contactPhone: {
    fontSize: typography.fontSize.md,
    color: colors.light.text.primary,
    fontWeight: "500",
  },
  actionsContainer: {
    marginTop: spacing[4],
    gap: spacing[3],
  },
});
