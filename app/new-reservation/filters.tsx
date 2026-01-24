/**
 * New Reservation Flow - Step 1: Filters
 */

import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "@/styles/theme";
import { Header } from "@/components/layout/Header";
import { NewReservationFiltersScreen } from "@/features/reservations";

export default function NewReservationFiltersRoute() {
  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <Header
        title="Nueva Reserva"
        context="player"
        showBack
        showLogo={false}
        showProfile={false}
      />
      <NewReservationFiltersScreen />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
});
