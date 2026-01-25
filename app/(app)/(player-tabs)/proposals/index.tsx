/**
 * Retos List Route
 * Feed de retos disponibles
 *
 * Un RETO se crea cuando una reserva tiene rsv_necesita_rival = 'SI'
 */

import { View, StyleSheet } from "react-native";
import { colors } from "@/styles/theme";
import { Header } from "@/components/layout/Header";
import { RetosScreen } from "@/features/proposals/screens/RetosScreen";

export default function RetosIndex() {
  return (
    <View style={styles.container}>
      <Header title="Retos" context="player" />
      <RetosScreen />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
});
