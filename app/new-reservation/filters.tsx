/**
 * New Reservation Flow - Step 1: Filters
 */

import { View, StyleSheet } from "react-native";
import { colors } from "@/styles/theme";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { NewReservationFiltersScreen } from "@/features/reservations";
import { router } from "expo-router";

export default function NewReservationFiltersRoute() {
  return (
    <View style={styles.container}>
      <ScreenHeader title="Nueva reserva" onBack={() => router.back()} />
      <NewReservationFiltersScreen />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
});
