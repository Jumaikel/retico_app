/**
 * Profile Screen (Shared)
 * Perfil de usuario universal - funciona para todos los roles
 */

import { View, StyleSheet } from "react-native";
import { colors } from "@/styles/theme";
import { Header } from "@/components/layout/Header";
import ProfileScreen from "@/features/profile/screens/ProfileScreen";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "expo-router";

export default function Profile() {
  const user = useAuthStore((state) => state.user);
  const router = useRouter();

  // Determinar contexto del header según rol
  // roleId: 1 o 3 = ADMIN, 2 = PLAYER
  const isAdmin = user?.roleId === 1 || user?.roleId === 3;
  const context = isAdmin ? "admin" : "player";

  const handlePressFavorites = () => {
    router.push("/(app)/favorites");
  };

  return (
    <View style={styles.container}>
      <Header title="Perfil" context={context} />
      <ProfileScreen onPressFavorites={handlePressFavorites} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.secondary,
  },
});
