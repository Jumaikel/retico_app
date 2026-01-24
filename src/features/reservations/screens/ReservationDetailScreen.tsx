/**
 * ReservationDetailScreen
 * Pantalla completa para mostrar los detalles de una reservación
 * Incluye toda la información y el challenge si existe
 */

import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Pressable,
  RefreshControl,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, spacing, typography } from "@/styles/theme";
import { useReservationFullDetail } from "../hooks/useReservationFullDetail";
import {
  ReservationStatusCard,
  ReservationDateTimeCard,
  ReservationCourtCard,
  ReservationUserCard,
  ReservationPriceCard,
  ReservationCommentCard,
  ReservationNeedsRivalBadge,
} from "../components/ReservationFullDetailComponents";
import { ChallengeDisplayCard } from "../components/ChallengeDisplayCard";

export default function ReservationDetailScreen() {
  const router = useRouter();
  const { reservationId, id } = useLocalSearchParams<{
    reservationId?: string;
    id?: string;
  }>();

  // Normalizar el ID (puede venir como 'id' o 'reservationId')
  const normalizedId = id || reservationId;
  const { data, isLoading, error, refresh } =
    useReservationFullDetail(normalizedId);

  const [refreshing, setRefreshing] = React.useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  if (isLoading && !data) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={colors.brand.primary} />
          <Text style={styles.loaderText}>Cargando reservación...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !data) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Error</Text>
          <Text style={styles.errorText}>
            {error || "No se pudo cargar la reservación"}
          </Text>
          <Pressable onPress={() => router.back()} style={styles.errorButton}>
            <Text style={styles.errorButtonText}>Volver</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const { reservation, court, booker, sport, challenge } = data;

  // Formato de tiempo para el challenge
  const reservationTime = reservation.startTime
    ? `${reservation.startTime.substring(0, 5)} - ${reservation.endTime.substring(0, 5)}`
    : undefined;

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color={colors.light.text.primary} />
        </Pressable>
        <Text style={styles.headerTitle}>Detalle de Reservación</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[colors.brand.primary]}
            tintColor={colors.brand.primary}
          />
        }
      >
        {/* Estado */}
        {reservation.status && (
          <ReservationStatusCard
            status={reservation.status}
            createdAt={reservation.createdAt}
          />
        )}

        {/* Busca rival badge */}
        <ReservationNeedsRivalBadge needsOpponent={reservation.needsOpponent} />

        {/* Challenge si existe */}
        {challenge && (
          <ChallengeDisplayCard
            challenge={challenge}
            creator={booker}
            reservationDate={reservation.date}
            reservationTime={reservationTime}
          />
        )}

        {/* Fecha y Hora */}
        <ReservationDateTimeCard
          date={reservation.date}
          startTime={reservation.startTime}
          endTime={reservation.endTime}
        />

        {/* Cancha */}
        <ReservationCourtCard court={court} sport={sport} />

        {/* Usuario */}
        <ReservationUserCard user={booker} />

        {/* Precio */}
        <ReservationPriceCard
          pricePerHour={reservation.pricePerHour}
          payment={reservation.payment}
        />

        {/* Comentarios */}
        <ReservationCommentCard comment={reservation.comment} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.light.surface.primary,
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    backgroundColor: colors.light.surface.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
  },
  backButton: {
    padding: spacing[2],
    marginLeft: -spacing[2],
  },
  headerTitle: {
    ...typography.variants.h2,
    color: colors.light.text.primary,
    fontWeight: typography.fontWeight.semibold,
    flex: 1,
    textAlign: "center",
  },
  headerSpacer: {
    width: 40,
  },

  // ScrollView
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing[4],
    gap: spacing[4],
    paddingBottom: spacing[8],
  },

  // Loading
  loaderContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[3],
  },
  loaderText: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
  },

  // Error
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing[6],
    gap: spacing[3],
  },
  errorTitle: {
    ...typography.variants.h2,
    color: colors.light.text.primary,
    fontWeight: typography.fontWeight.semibold,
  },
  errorText: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    textAlign: "center",
  },
  errorButton: {
    marginTop: spacing[4],
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[6],
    backgroundColor: colors.brand.primary,
    borderRadius: spacing.radius.lg,
  },
  errorButtonText: {
    ...typography.variants.label,
    color: colors.light.surface.primary,
    fontWeight: typography.fontWeight.semibold,
  },
});
