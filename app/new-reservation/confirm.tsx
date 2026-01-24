/**
 * New Reservation Flow - Step 3: Confirmation
 */

import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "@/styles/theme";
import { Header } from "@/components/layout/Header";
import { BookingConfirmationScreen } from "@/features/reservations";

export default function BookingConfirmationRoute() {
  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <Header
        title="Confirmar Reserva"
        context="player"
        showBack
        showLogo={false}
        showProfile={false}
      />
      <BookingConfirmationScreen />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
});
