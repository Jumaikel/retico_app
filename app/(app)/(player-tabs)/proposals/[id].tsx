/**
 * Challenge Detail Route
 * Detalle de un reto específico
 */

import { View, StyleSheet } from "react-native";
import { colors } from "@/styles/theme";

import { ProposalDetailScreen } from "@/features/proposals/screens/ProposalDetailScreen";
import React from "react";
import { HeaderBar } from "@/features/profile";
import { router } from "expo-router";

export default function ChallengeDetail() {
  return (
    <View style={styles.container}>
      <HeaderBar title="Detalle Reto" onPressLeft={() => router.back()} />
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
