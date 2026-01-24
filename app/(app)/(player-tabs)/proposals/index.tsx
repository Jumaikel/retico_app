/**
 * Proposals List Route
 * Lista de propuestas disponibles
 */

import { View, StyleSheet } from "react-native";
import { colors } from "@/styles/theme";
import { Header } from "@/components/layout/Header";
import { ProposalsScreen } from "@/features/proposals/screens/ProposalsScreen";

export default function ProposalsIndex() {
  return (
    <View style={styles.container}>
      <Header title="Propuestas" context="player" />
      <ProposalsScreen />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
});
