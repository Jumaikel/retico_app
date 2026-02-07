/**
 * Security Route
 * Ruta para la pantalla de seguridad
 */

import { View, StyleSheet } from "react-native";
import SecurityScreen from "@/features/profile/screens/SecurityScreen";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { useRouter } from "expo-router";
import { colors } from "@/styles/theme";

export default function SecurityRoute() {
  const router = useRouter();
  return (
    <View style={styles.container}>
      <ScreenHeader title="Seguridad" onBack={() => router.back()} />
      <SecurityScreen />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
});
