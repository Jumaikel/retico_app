/**
 * Reservation Detail Screen
 * Pantalla de detalle de una reservación
 */

import React, { useMemo } from "react";
import { ScrollView, View, Text, StyleSheet, Pressable } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  Info,
  Mail,
  MapPin,
  Phone,
  Star,
  UserRound,
} from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { InfoRowItem } from "@/features/profile/components/ProfileSharedComponents";
import {
  SectionCard,
  StatusBadge,
  ActionButton,
} from "../components/ReservationDetailComponents";
import { useBookingDetail } from "../hooks/useBookingDetail";
import { sportColors } from "../constants/bookings";

export default function ReservationDetailScreen() {
  const router = useRouter();
  const { reservationId } = useLocalSearchParams<{ reservationId?: string }>();
  const normalizedId = Array.isArray(reservationId)
    ? reservationId[0]
    : reservationId;
  const { booking, notFound } = useBookingDetail(normalizedId);

  const formattedDate = useMemo(() => {
    if (!booking) return "";
    return new Date(booking.date).toLocaleDateString("es-CR", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }, [booking]);

  const initials = useMemo(() => {
    if (!booking?.userName) return "";
    return booking.userName
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }, [booking?.userName]);

  if (notFound || !booking) {
    return (
      <View style={styles.notFoundContainer}>
        <Text style={styles.notFoundTitle}>Reserva no encontrada</Text>
        <ActionButton
          label="Volver"
          tone="neutral"
          onPress={() => router.back()}
        />
      </View>
    );
  }

  const sportColor = sportColors[booking.sport];

  return (
    <View style={styles.container}>
      {/* Header */}
      <SafeAreaView edges={["top"]} style={styles.headerSafeArea}>
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.backButtonPressed,
            ]}
          >
            <ArrowLeft size={20} color={colors.light.text.primary} />
          </Pressable>
          <Text style={styles.headerTitle}>Detalle de Reserva</Text>
        </View>
      </SafeAreaView>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.content}>
          {/* Estado */}
          <SectionCard
            title="Estado"
            icon={
              <CheckCircle2 size={18} color={colors.semantic.success.main} />
            }
            contentStyle={styles.statusContent}
          >
            <StatusBadge status={booking.status} />
            <CheckCircle2 size={28} color={colors.semantic.success.main} />
          </SectionCard>

          {/* Información de la cancha */}
          <SectionCard
            title="Información de la cancha"
            icon={<Info size={18} color={colors.light.text.primary} />}
          >
            <View style={styles.courtInfo}>
              <Text style={styles.courtName}>{booking.courtName}</Text>
              <View
                style={[
                  styles.sportBadge,
                  { backgroundColor: sportColor?.bg ?? colors.sport.default },
                ]}
              >
                <Text
                  style={[
                    styles.sportBadgeText,
                    { color: sportColor?.text ?? "***REMOVED***ffffff" },
                  ]}
                >
                  {booking.sport}
                </Text>
              </View>
            </View>
            <View style={styles.locationRow}>
              <MapPin size={18} color={colors.light.text.secondary} />
              <Text style={styles.locationText}>
                {booking.location ?? "Ubicación no disponible"}
              </Text>
            </View>
          </SectionCard>

          {/* Detalles de la reserva */}
          <SectionCard
            title="Detalles de la reserva"
            icon={<Calendar size={18} color={colors.light.text.primary} />}
          >
            <InfoRowItem
              icon={<Calendar size={18} color={colors.semantic.info.main} />}
              label="Fecha"
              value={formattedDate}
              tone="info"
            />
            <InfoRowItem
              icon={<Clock size={18} color="***REMOVED***7C3AED" />}
              label="Horario"
              value={booking.time}
              tone="warning"
            />
            <InfoRowItem
              icon={
                <DollarSign size={18} color={colors.semantic.success.main} />
              }
              label="Monto total"
              value={`₡${booking.price.toLocaleString("es-CR")}`}
              tone="success"
            />
          </SectionCard>

          {/* Información del cliente */}
          <SectionCard
            title="Información del cliente"
            icon={<UserRound size={18} color={colors.light.text.primary} />}
          >
            <View style={styles.clientHeader}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initials || "?"}</Text>
              </View>
              <View style={styles.clientInfo}>
                <Text style={styles.clientName}>
                  {booking.userName ?? "Cliente"}
                </Text>
                <View style={styles.ratingRow}>
                  <Star
                    size={16}
                    color={colors.semantic.warning.main}
                    fill={colors.semantic.warning.main}
                  />
                  <Text style={styles.ratingValue}>
                    {booking.rating?.toFixed(1) ?? "--"}
                  </Text>
                  <Text style={styles.ratingCount}>
                    ({booking.totalBookings ?? 0} reservas)
                  </Text>
                </View>
              </View>
            </View>

            <InfoRowItem
              icon={<Phone size={18} color={colors.light.text.secondary} />}
              label="Teléfono"
              value={booking.userPhone ?? "Sin teléfono"}
            />
            <InfoRowItem
              icon={<Mail size={18} color={colors.light.text.secondary} />}
              label="Correo"
              value={booking.userEmail ?? "Sin correo"}
            />
          </SectionCard>

          {/* Acciones */}
          <SectionCard
            title="Acciones"
            icon={<CheckCircle2 size={18} color={colors.light.text.primary} />}
          >
            <View style={styles.actionsContainer}>
              <ActionButton
                label="Marcar inasistencia"
                tone="warning"
                onPress={() => {
                  console.log("Marcar inasistencia");
                }}
              />
              <ActionButton
                label="Cancelar reserva"
                tone="neutral"
                onPress={() => {
                  console.log("Cancelar reserva");
                }}
              />
              <ActionButton
                label="Ver historial"
                tone="primary"
                onPress={() => {
                  console.log("Ver historial");
                }}
              />
            </View>
          </SectionCard>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.surface.primary,
  },
  notFoundContainer: {
    flex: 1,
    backgroundColor: colors.light.surface.primary,
    paddingHorizontal: spacing[4],
    justifyContent: "center",
    alignItems: "center",
    gap: spacing[4],
  },
  notFoundTitle: {
    ...typography.variants.h5,
    color: colors.light.text.primary,
  },

  // Header
  headerSafeArea: {
    backgroundColor: colors.light.surface.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    backgroundColor: colors.light.surface.primary,
  },
  backButton: {
    width: spacing[10],
    height: spacing[10],
    borderRadius: spacing.radius.full,
    backgroundColor: colors.light.background.secondary,
    alignItems: "center",
    justifyContent: "center",
  },
  backButtonPressed: {
    opacity: 0.7,
  },
  headerTitle: {
    ...typography.variants.h4,
    color: colors.light.text.primary,
    flex: 1,
  },

  // Content
  scrollContent: {
    paddingBottom: spacing[8],
  },
  content: {
    padding: spacing[4],
    gap: spacing[4],
  },

  // Status
  statusContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  // Court Info
  courtInfo: {
    gap: spacing[2],
  },
  courtName: {
    ...typography.variants.label,
    color: colors.light.text.primary,
  },
  sportBadge: {
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1.5],
    borderRadius: spacing.radius.full,
    alignSelf: "flex-start",
  },
  sportBadgeText: {
    ...typography.variants.caption,
    fontWeight: typography.fontWeight.semibold,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    marginTop: spacing[1],
  },
  locationText: {
    ...typography.variants.bodySmall,
    color: colors.light.text.secondary,
  },

  // Client Info
  clientHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: spacing.radius.full,
    backgroundColor: colors.semantic.info.bg,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.semantic.info.dark,
  },
  clientInfo: {
    flex: 1,
  },
  clientName: {
    ...typography.variants.label,
    color: colors.light.text.primary,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
    marginTop: spacing[1],
  },
  ratingValue: {
    ...typography.variants.bodySmall,
    fontWeight: typography.fontWeight.semibold,
    color: colors.light.text.primary,
  },
  ratingCount: {
    ...typography.variants.caption,
    color: colors.light.text.secondary,
  },

  // Actions
  actionsContainer: {
    gap: spacing[2],
  },
});
