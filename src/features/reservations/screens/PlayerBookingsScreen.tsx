/**
 * Player Bookings Screen
 * Pantalla de gestión de reservas para jugadores
 */

import React, { useState } from "react";
import {
  ScrollView,
  View,
  StyleSheet,
  Pressable,
  Text,
  RefreshControl,
} from "react-native";
import { Filter } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import {
  BookingsStatsRow,
  BookingsFiltersPanel,
  BookingsList,
  EmptyBookingsState,
} from "../components/BookingsComponents";
import { useBookingsFilters } from "../hooks/useBookingsFilters";
import { Booking } from "../types";
import { BANNER_HEIGHT, TAB_BAR_HEIGHT, useAds } from "@/features/ads";

interface PlayerBookingsScreenProps {
  bookings: Booking[];
  onOpenBooking?: (booking: Booking) => void;
  onCancel?: (id: string) => void;
  initialCourtId?: string;
  initialDate?: string;
  initialTime?: string;
  refreshing?: boolean;
  onRefresh?: () => void;
}

export default function PlayerBookingsScreen({
  bookings,
  onOpenBooking,
  onCancel,
  initialCourtId,
  initialDate,
  initialTime,
  refreshing = false,
  onRefresh,
}: PlayerBookingsScreenProps) {
  const [showFilters, setShowFilters] = useState(false);
  const { canShowAds } = useAds();

  const {
    filterStatus,
    setFilterStatus,
    filterSport,
    setFilterSport,
    filterDate,
    setFilterDate,
    setSpecificDateFilter,
    filterCourtId,
    setFilterCourtId,
    filterNeedsRival,
    setFilterNeedsRival,
    hasActiveFilters,
    filteredBookings,
    pendingCount,
    acceptedCount,
    completedCount,
    availableCourts,
    availableSports,
    clearFilters,
  } = useBookingsFilters(bookings);

  // Aplicar filtros iniciales desde parámetros de navegación
  React.useEffect(() => {
    if (initialCourtId) {
      setFilterCourtId(initialCourtId);
      setShowFilters(true);
    }
    if (initialDate) {
      // Determinar el filtro de fecha apropiado
      const bookingDate = new Date(initialDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      bookingDate.setHours(0, 0, 0, 0);

      if (bookingDate.getTime() === today.getTime()) {
        setFilterDate("today");
      } else {
        // Si no es hoy, dejar "all" para que se vean todas las fechas
        setFilterDate("all");
      }
      setShowFilters(true);
    }
  }, [initialCourtId, initialDate, setFilterCourtId, setFilterDate]);

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          canShowAds && { paddingBottom: BANNER_HEIGHT },
        ]}
        refreshControl={
          onRefresh ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[colors.brand.primary]}
              tintColor={colors.brand.primary}
            />
          ) : undefined
        }
      >
        <View style={styles.content}>
          {/* Filter Toggle Button */}
          <Pressable
            onPress={() => setShowFilters(!showFilters)}
            style={styles.filterButton}
          >
            <Filter size={20} color={colors.light.text.primary} />
            <Text style={styles.filterButtonText}>
              {showFilters ? "Ocultar filtros" : "Mostrar filtros"}
            </Text>
          </Pressable>

          {/* Stats */}
          <BookingsStatsRow
            pendingCount={pendingCount}
            acceptedCount={acceptedCount}
            completedCount={completedCount}
          />

          {/* Filters */}
          {showFilters && (
            <BookingsFiltersPanel
              filterStatus={filterStatus}
              setFilterStatus={setFilterStatus}
              filterSport={filterSport}
              setFilterSport={setFilterSport}
              filterDate={filterDate}
              setFilterDate={setFilterDate}
              setSpecificDateFilter={setSpecificDateFilter}
              filterCourtId={filterCourtId}
              setFilterCourtId={setFilterCourtId}
              filterNeedsRival={filterNeedsRival}
              setFilterNeedsRival={setFilterNeedsRival}
              availableCourts={availableCourts}
              availableSports={availableSports}
              hasActiveFilters={hasActiveFilters}
              onClear={clearFilters}
              onFilterSelect={() => setShowFilters(false)}
            />
          )}

          {/* List */}
          {filteredBookings.length > 0 ? (
            <BookingsList
              bookings={filteredBookings}
              onOpenBooking={onOpenBooking}
              onCancel={onCancel}
              userType="player"
            />
          ) : (
            <EmptyBookingsState hasActiveFilters={hasActiveFilters} />
          )}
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
  scrollContent: {
    paddingBottom: spacing[6],
  },
  content: {
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
    gap: spacing[4],
  },
  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[2],
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
    backgroundColor: colors.light.background.secondary,
    borderRadius: spacing.radius.md,
    borderWidth: 1,
    borderColor: colors.light.border.medium,
  },
  filterButtonText: {
    ...typography.variants.labelSmall,
    color: colors.light.text.primary,
    fontWeight: typography.fontWeight.semibold,
  },
});
