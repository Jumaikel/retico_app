/**
 * PlayerReservationsScreen
 * Lista de reservaciones del jugador con tabs y filtros
 */

import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Pressable,
} from "react-native";
import { useRouter } from "expo-router";
import { Filter } from "lucide-react-native";
import { colors, spacing, typography, shadows } from "@/styles/theme";
import { SegmentedTabs } from "@/components/ui/SegmentedTabs";
import { usePlayerReservations } from "../hooks/usePlayerReservations";
import {
  PlayerReservationCard,
  NewReservationCtaCard,
} from "../components/PlayerReservationComponents";
import type { ReservationTab } from "../types/player-reservation.types";

export function PlayerReservationsScreen() {
  const router = useRouter();
  const { reservations, tab, setTab, isLoading, error } =
    usePlayerReservations();
  const [showFilters, setShowFilters] = useState(false);

  const handleNewReservation = () => {
    router.push("/new-reservation/filters");
  };

  const handleReservationPress = (id: string) => {
    router.push(`/reservations/${id}`);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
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
            value={tab}
            onChange={setTab}
          />
        </View>

        {/* Filter Button */}
        <Pressable
          style={styles.filterButton}
          onPress={() => setShowFilters(!showFilters)}
        >
          <Filter size={20} color={colors.light.text.secondary} />
          <Text style={styles.filterText}>Filtrar</Text>
        </Pressable>

        {/* Content */}
        {isLoading ? (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="large" color={colors.brand.primary} />
          </View>
        ) : error ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>Error</Text>
            <Text style={styles.emptyDescription}>{error}</Text>
          </View>
        ) : reservations.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>
              {tab === "upcoming"
                ? "No tienes reservas próximas"
                : "No tienes reservas en historial"}
            </Text>
            <Text style={styles.emptyDescription}>
              {tab === "upcoming"
                ? "¡Haz tu primera reserva ahora!"
                : "Tus reservas pasadas aparecerán aquí"}
            </Text>
          </View>
        ) : (
          <View style={styles.listContainer}>
            {reservations.map((reservation) => (
              <PlayerReservationCard
                key={reservation.id}
                reservation={reservation}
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
});
