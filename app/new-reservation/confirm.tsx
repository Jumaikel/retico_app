/**
 * New Reservation Flow - Step 3: Confirmation
 */

import { BookingConfirmationScreen } from "@/features/reservations";
import { View, StyleSheet } from "react-native";
import { colors } from "@/styles/theme";
import { Header } from "@/components/layout/Header";

export default function BookingConfirmationRoute() {
  return (
    <View style={styles.container}>
      <Header title="Retos" context="player" />
      <BookingConfirmationScreen />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
});
