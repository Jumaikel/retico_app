/**
 * Favorites Screen
 * Pantalla de canchas favoritas del usuario
 */

import { View, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { colors } from "@/styles/theme";
import { FavoriteCourtsScreen } from "@/features/courts";
import { ScreenHeader } from "@/components/ui/ScreenHeader";

export default function FavoritesScreen() {
  const router = useRouter();

  const handleCourtPress = (courtId: string) => {
    router.push(`/courts/${courtId}`);
  };

  return (
    <View style={styles.container}>
      <ScreenHeader title="Mis Favoritos" onBack={() => router.back()} />
      <FavoriteCourtsScreen onCourtPress={handleCourtPress} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
});
