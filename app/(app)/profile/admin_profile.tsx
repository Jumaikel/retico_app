/**
 * Profile Screen (Admin Tab)
 * Perfil del administrador
 */

import { View, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import ProfileScreen from "@/features/profile/screens/ProfileScreen";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { colors } from "@/styles/theme";

export default function AdminProfileScreen() {
  const router = useRouter();

  const handlePressFavorites = () => {
    router.push("/(app)/favorites");
  };

  return (
    <View style={styles.container}>
      <ScreenHeader title="Mi Perfil" onBack={() => router.back()} />
      <ProfileScreen
        onPressLogout={() => router.push("/(app)/logout")}
        onPressFavorites={handlePressFavorites}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
});
