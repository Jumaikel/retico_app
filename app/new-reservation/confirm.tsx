/**
 * New Reservation Flow - Step 3: Confirmation
 */

import { View, StyleSheet } from "react-native";
import { colors } from "@/styles/theme";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { BookingConfirmationScreen } from "@/features/reservations";
import { router } from "expo-router";

export default function BookingConfirmationRoute() {
  return (
    <View style={styles.container}>
      <ScreenHeader title="Confirmar reserva" onBack={() => router.back()} />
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
