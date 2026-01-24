/**
 * Proposal Participants Route
 * Gestión de participantes de una propuesta
 */

import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "@/styles/theme";
import { Header } from "@/components/layout/Header";
import { ProposalParticipantsScreen } from "@/features/proposals/screens/ProposalParticipantsScreen";

export default function ProposalParticipants() {
  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <Header
        title="Participantes"
        context="player"
        showBack
        showLogo={false}
        showProfile={false}
      />
      <ProposalParticipantsScreen />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.secondary,
  },
});
