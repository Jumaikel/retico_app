/**
 * Reservations Screen (Player Tab)
 * Ver mis reservas
 */

import { View, StyleSheet } from "react-native";
import { colors } from "@/styles/theme";
import { Header } from "@/components/layout/Header";
import { PlayerReservationsScreen } from "@/features/reservations";
import { FilterButton } from "@/features/reservations/components/FilterButton";
import { ReservationFiltersModal } from "@/features/reservations/components/ReservationFiltersModal";
import {
  useReservationFiltersStore,
  selectHasActiveFilters,
} from "@/features/reservations/store/reservationFiltersStore";

export default function ReservationsRoute() {
  const hasActiveFilters = useReservationFiltersStore(selectHasActiveFilters);
  const openFiltersModal = useReservationFiltersStore(
    (state) => state.openFiltersModal,
  );

  return (
    <View style={styles.container}>
      <Header
        title="Mis Reservas"
        context="player"
        rightElement={
          <FilterButton
            hasActiveFilters={hasActiveFilters}
            onPress={openFiltersModal}
          />
        }
      />
      <PlayerReservationsScreen />
      <ReservationFiltersModal />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
});
