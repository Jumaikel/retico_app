/**
 * Reservations Screen (Player Tab)
 * Ver mis reservas
 */

import { View, StyleSheet } from "react-native";
import { colors } from "@/styles/theme";
import { Header } from "@/components/layout/Header";
import { PlayerReservationsScreen } from "@/features/reservations";

export default function ReservationsRoute() {
  return (
    <View style={styles.container}>
      <Header title="Mis Reservas" context="player" />
      <PlayerReservationsScreen />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
});
