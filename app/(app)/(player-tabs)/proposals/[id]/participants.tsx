/**
 * Proposal Participants Route
 * Gestión de participantes de una propuesta
 */

import { StyleSheet, View } from "react-native";
import { colors } from "@/styles/theme";
import { Header } from "@/components/layout/Header";
import { ProposalParticipantsScreen } from "@/features/proposals/screens/ProposalParticipantsScreen";

export default function ProposalParticipants() {
  return (
    <View style={styles.container}>
      <Header title="" context="player" />
      <ProposalParticipantsScreen />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
});
