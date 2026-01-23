/**
 * PlayerReservationsScreen
 * Lista de reservaciones del jugador con tabs y filtros
 * Conectado a Supabase via React Query + Zustand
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
import { useRouter } from "expo-router";
import { Filter } from "lucide-react-native";
import { colors, spacing, typography, shadows } from "@/styles/theme";
import { SegmentedTabs } from "@/components/ui/SegmentedTabs";
import { useMyReservations } from "../hooks/useReservations";
import {
  useReservationFiltersStore,
  selectHasActiveFilters,
  type ReservationTab,
} from "../store/reservationFiltersStore";
import {
  PlayerReservationCard,
  NewReservationCtaCard,
} from "../components/PlayerReservationComponents";

export function PlayerReservationsScreen() {
  const router = useRouter();

  // React Query for server state
  const { reservations, isLoading, error, refetch, isRefetching } =
    useMyReservations();

  // Zustand for UI state
  const activeTab = useReservationFiltersStore((state) => state.activeTab);
  const setActiveTab = useReservationFiltersStore(
    (state) => state.setActiveTab,
  );
  const openFiltersModal = useReservationFiltersStore(
    (state) => state.openFiltersModal,
  );
  const hasActiveFilters = useReservationFiltersStore(selectHasActiveFilters);

  const handleNewReservation = () => {
    // Nuevo flujo de 5 pasos: Court → Date → Time → Opponent → Confirm
    router.push("/(app)/reservations/select-court");
  };

  const handleReservationPress = (id: number) => {
    router.push(`/(app)/reservations/${id}`);
  };

  const handleTabChange = (tab: ReservationTab) => {
    setActiveTab(tab);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            colors={[colors.brand.primary]}
            tintColor={colors.brand.primary}
          />
        }
      >
        {/* CTA Nueva Reserva */}
        <NewReservationCtaCard onPress={handleNewReservation} />

        {/* Tabs Container */}
        <View style={styles.tabsContainer}>
          <SegmentedTabs<ReservationTab>
            tabs={[
              { value: "upcoming", label: "Próximas" },
              { value: "history", label: "Historial" },
            ]}
            value={activeTab}
            onChange={handleTabChange}
          />
        </View>

        {/* Filter Button */}
        <Pressable
          style={[
            styles.filterButton,
            hasActiveFilters && styles.filterButtonActive,
          ]}
          onPress={openFiltersModal}
        >
          <Filter
            size={20}
            color={
              hasActiveFilters
                ? colors.brand.primary
                : colors.light.text.secondary
            }
          />
          <Text
            style={[
              styles.filterText,
              hasActiveFilters && styles.filterTextActive,
            ]}
          >
            Filtrar
            {hasActiveFilters && " •"}
          </Text>
        </Pressable>

        {/* Content */}
        {isLoading ? (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="large" color={colors.brand.primary} />
          </View>
        ) : error ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>Error</Text>
            <Text style={styles.emptyDescription}>
              {error instanceof Error
                ? error.message
                : "No se pudieron cargar las reservaciones"}
            </Text>
            <Pressable style={styles.retryButton} onPress={() => refetch()}>
              <Text style={styles.retryText}>Reintentar</Text>
            </Pressable>
          </View>
        ) : reservations.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>
              {activeTab === "upcoming"
                ? "No tienes reservas próximas"
                : "No tienes reservas en historial"}
            </Text>
            <Text style={styles.emptyDescription}>
              {activeTab === "upcoming"
                ? "¡Haz tu primera reserva ahora!"
                : "Tus reservas pasadas aparecerán aquí"}
            </Text>
          </View>
        ) : (
          <View style={styles.listContainer}>
            {reservations.map((reservation) => (
              <PlayerReservationCard
                key={reservation.id}
                reservation={{
                  id: String(reservation.id),
                  courtName: reservation.courtName,
                  sportName: reservation.sportName as any,
                  dateISO: reservation.dateISO,
                  startTime: reservation.startTime,
                  endTime: reservation.endTime,
                  totalPaidCents: reservation.totalPaidCents,
                  status: reservation.status,
                  needsRival: reservation.needsRival,
                  interestedTeamsCount: reservation.interestedTeamsCount,
                }}
                onPress={() => handleReservationPress(reservation.id)}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.secondary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
    paddingBottom: spacing[8],
  },
  tabsContainer: {
    marginBottom: spacing[4],
  },
  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-end",
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[3],
    borderRadius: spacing[2],
    backgroundColor: colors.light.surface.primary,
    marginBottom: spacing[4],
    gap: spacing[2],
    ...shadows.xs,
  },
  filterText: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
    fontWeight: "500",
  },
  listContainer: {
    gap: spacing[3],
  },
  loaderContainer: {
    paddingVertical: spacing[12],
    alignItems: "center",
  },
  emptyContainer: {
    paddingVertical: spacing[12],
    alignItems: "center",
    paddingHorizontal: spacing[4],
  },
  emptyTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: "600",
    color: colors.light.text.primary,
    marginBottom: spacing[2],
    textAlign: "center",
  },
  emptyDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
    textAlign: "center",
  },
  retryButton: {
    marginTop: spacing[4],
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[4],
    backgroundColor: colors.brand.primary,
    borderRadius: spacing[2],
  },
  retryText: {
    color: colors.light.surface.primary,
    fontWeight: "600",
    fontSize: typography.fontSize.sm,
  },
  filterButtonActive: {
    borderColor: colors.brand.primary,
    borderWidth: 1,
  },
  filterTextActive: {
    color: colors.brand.primary,
  },
});
