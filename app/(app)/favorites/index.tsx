/**
 * Favorites Screen
 * Pantalla de canchas favoritas del usuario
 */

import { View, StyleSheet } from "react-native";
import { Stack, useRouter } from "expo-router";
import { colors } from "@/styles/theme";
import { FavoriteCourtsScreen } from "@/features/courts";
import { HeaderBar } from "@/features/profile";

export default function FavoritesScreen() {
  const router = useRouter();

  const handleCourtPress = (courtId: string) => {
    router.push(`/courts/${courtId}`);
  };

  return (
    <View style={styles.container}>
      <HeaderBar title="Mis Favoritos" onPressLeft={() => router.back()} />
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
