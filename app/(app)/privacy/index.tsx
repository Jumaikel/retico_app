/**
 * Privacy Route
 * Ruta para la pantalla de privacidad
 */

import { View, StyleSheet } from "react-native";
import PrivacyScreen from "@/features/profile/screens/PrivacyScreen";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { useRouter } from "expo-router";
import { colors } from "@/styles/theme";

export default function PrivacyRoute() {
  const router = useRouter();
  return (
    <View style={styles.container}>
      <ScreenHeader title="Privacidad" onBack={() => router.back()} />
      <PrivacyScreen />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
});
