/**
 * New Reservation Flow - Step 2: Courts
 */

import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "@/styles/theme";
import { Header } from "@/components/layout/Header";
import { AvailableCourtsScreen } from "@/features/reservations";

export default function AvailableCourtsRoute() {
  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <Header
        title="Canchas Disponibles"
        context="player"
        showBack
        showLogo={false}
        showProfile={false}
      />
      <AvailableCourtsScreen />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
});
