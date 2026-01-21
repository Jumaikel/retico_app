/**
 * Player Profile Screen Route
 * Pantalla de perfil del jugador
 */

import { View, StyleSheet } from "react-native";
import { colors } from "@/styles/theme";
import { Header } from "@/components/layout/Header";
import { PlayerProfileScreen } from "@/features/profile/screens";

export default function PlayerProfile() {
  return (
    <View style={styles.container}>
      <Header title="Perfil" context="player" />
      <PlayerProfileScreen />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.secondary,
  },
});
