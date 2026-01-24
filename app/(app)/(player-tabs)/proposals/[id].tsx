/**
 * Proposal Detail Route
 * Detalle de una propuesta específica
 */

import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "@/styles/theme";
import { Header } from "@/components/layout/Header";
import { ProposalDetailScreen } from "@/features/proposals/screens/ProposalDetailScreen";

export default function ProposalDetail() {
  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <Header
        title="Detalle"
        context="player"
        showBack
        showLogo={false}
        showProfile={false}
      />
      <ProposalDetailScreen />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.secondary,
  },
});
