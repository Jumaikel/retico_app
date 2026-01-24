/**
 * Admin Bookings Screen
 * Pantalla de gestión de reservas para administradores
 */

import React, { useState } from "react";
import { ScrollView, View, StyleSheet, Pressable, Text } from "react-native";
import { colors, spacing } from "@/styles/theme";
import {
  BookingsStatsRow,
  BookingsFiltersPanel,
  BookingsList,
  EmptyBookingsState,
} from "../components/BookingsComponents";
import { useBookingsFilters } from "../hooks/useBookingsFilters";
import { Booking } from "../types";

interface AdminBookingsScreenProps {
  bookings: Booking[];
  onOpenBooking?: (booking: Booking) => void;
  onAccept?: (id: string) => void;
  onReject?: (id: string) => void;
}

export default function AdminBookingsScreen({
  bookings,
  onOpenBooking,
  onAccept,
  onReject,
}: AdminBookingsScreenProps) {
  const [showFilters, setShowFilters] = useState(false);

  const {
    filterStatus,
    setFilterStatus,
    filterSport,
    setFilterSport,
    hasActiveFilters,
    filteredBookings,
    pendingCount,
    acceptedCount,
    completedCount,
    clearFilters,
  } = useBookingsFilters(bookings);

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.content}>
          {/* Toggle Filters */}
          <View style={{ alignItems: "flex-end" }}>
            <Pressable onPress={() => setShowFilters((s) => !s)}>
              <Text style={{ color: colors.brand.primary, fontWeight: "600" }}>
                {showFilters ? "Ocultar filtros" : "Mostrar filtros"}
              </Text>
            </Pressable>
          </View>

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
              hasActiveFilters={hasActiveFilters}
              onClear={clearFilters}
            />
          )}

          {/* List */}
          {filteredBookings.length > 0 ? (
            <BookingsList
              bookings={filteredBookings}
              onOpenBooking={onOpenBooking}
              onAccept={onAccept}
              onReject={onReject}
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
});
