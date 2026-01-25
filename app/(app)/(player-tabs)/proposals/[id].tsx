/**
 * Challenge Detail Route
 * Detalle de un reto específico
 */

import { View, StyleSheet } from "react-native";
import { colors } from "@/styles/theme";
import { Header } from "@/components/layout/Header";
import { ProposalDetailScreen } from "@/features/proposals/screens/ProposalDetailScreen";
import React from "react";

export default function ChallengeDetail() {
  return (
    <View style={styles.container}>
      <Header context="player" title={""} />
      <ProposalDetailScreen />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.secondary,
  },
});
