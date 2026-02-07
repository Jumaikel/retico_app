/**
 * Proposal Participants Route
 * Gestión de participantes de una propuesta
 */

import { StyleSheet, View } from "react-native";
import { colors } from "@/styles/theme";
import { ProposalParticipantsScreen } from "@/features/proposals/screens/ProposalParticipantsScreen";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { router } from "expo-router";

export default function ProposalParticipants() {
  return (
    <View style={styles.container}>
      <ScreenHeader title="Postulaciones" onBack={() => router.back()} />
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
