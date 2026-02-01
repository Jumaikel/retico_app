/**
 * Challenge Detail Route
 * Detalle de un reto específico
 */

import { View, StyleSheet } from "react-native";
import { colors } from "@/styles/theme";

import { ProposalDetailScreen } from "@/features/proposals/screens/ProposalDetailScreen";
import React from "react";
import { HeaderBar } from "@/features/profile";
import { router, useLocalSearchParams } from "expo-router";
import { MoreVertical } from "lucide-react-native";
import { useProposalDetailQuery } from "@/features/proposals/hooks/useProposalDetailQuery";
import { useAuthStore } from "@/store/authStore";

export default function ChallengeDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const currentUserId = useAuthStore((state) => state.user?.id);
  const screenRef = React.useRef<{ openMenu: () => void }>(null);

  const { isOrganizer } = useProposalDetailQuery({
    challengeId: parseInt(id || "0", 10),
    currentUserId,
  });

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Detalle Reto"
        onPressLeft={() => router.back()}
        onPressRight={
          isOrganizer ? () => screenRef.current?.openMenu() : undefined
        }
        rightIcon={isOrganizer ? MoreVertical : undefined}
      />
      <ProposalDetailScreen ref={screenRef} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.secondary,
  },
});
