/**
 * New Reservation Flow - Step 2: Courts
 */

import { View, StyleSheet } from "react-native";
import { colors } from "@/styles/theme";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { AvailableCourtsScreen } from "@/features/reservations";
import { router } from "expo-router";

export default function AvailableCourtsRoute() {
  return (
    <View style={styles.container}>
      <ScreenHeader title="Seleccionar cancha" onBack={() => router.back()} />
      <AvailableCourtsScreen />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
});
