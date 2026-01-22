/**
 * Profile Screen (Shared)
 * Perfil de usuario - detecta el rol y muestra la pantalla correspondiente
 * - PLAYER (roleId: 2) → PlayerProfileScreen
 * - ADMIN (roleId: 1) → ProfileScreenAdmin
 */

import { View, StyleSheet } from "react-native";
import { colors } from "@/styles/theme";
import { Header } from "@/components/layout/Header";
import { PlayerProfileScreen } from "@/features/profile/screens";
import ProfileScreenAdmin from "@/features/profile/screens/ProfileScreenAdmin";
import { useAuthStore } from "@/store/authStore";

export default function ProfileScreen() {
  const user = useAuthStore((state) => state.user);

  // Determinar si es admin o player
  // roleId: 1 = ADMIN, 2 = PLAYER
  const isAdmin = user?.roleId === 1;
  const context = isAdmin ? "admin" : "player";

  return (
    <View style={styles.container}>
      <Header title="Perfil" context={context} />
      {isAdmin ? <ProfileScreenAdmin /> : <PlayerProfileScreen />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.secondary,
  },
});
