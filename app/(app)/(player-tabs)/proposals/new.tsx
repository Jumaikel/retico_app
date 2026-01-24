/**
 * Create Proposal Route
 * Crear una nueva propuesta
 */

import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "@/styles/theme";
import { Header } from "@/components/layout/Header";
import { CreateProposalScreen } from "@/features/proposals/screens/CreateProposalScreen";

export default function CreateProposal() {
  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <Header
        title="Nueva Propuesta"
        context="player"
        showBack
        showLogo={false}
        showProfile={false}
      />
      <CreateProposalScreen />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.secondary,
  },
});
