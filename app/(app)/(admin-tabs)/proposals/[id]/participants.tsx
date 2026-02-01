/**
 * Admin Challenge Participants Route
 * Lista de participantes de un reto (vista admin)
 */

import { View, StyleSheet } from "react-native";
import { colors } from "@/styles/theme";
import { ProposalParticipantsScreen } from "@/features/proposals/screens/ProposalParticipantsScreen";
import React from "react";
import { HeaderBar } from "@/features/profile";
import { router } from "expo-router";

export default function AdminChallengeParticipants() {
  return (
    <View style={styles.container}>
      <HeaderBar title="Participantes" onPressLeft={() => router.back()} />
      <ProposalParticipantsScreen />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.secondary,
  },
});
