/**
 * Court Detail Route
 * Detalle de una cancha — con header minimalista unificado
 */

import { View, StyleSheet } from "react-native";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { CourtDetailScreen } from "@/features/courts";
import { router } from "expo-router";
import { colors } from "@/styles/theme";

export default function CourtDetailsScreen() {
  return (
    <View style={styles.container}>
      <ScreenHeader title="Detalle de cancha" onBack={() => router.back()} />
      <CourtDetailScreen />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
});
