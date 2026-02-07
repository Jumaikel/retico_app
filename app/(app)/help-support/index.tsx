/**
 * Help & Support Route
 * Ruta para la pantalla de ayuda y soporte
 */

import { View, StyleSheet } from "react-native";
import HelpSupportScreen from "@/features/profile/screens/HelpSupportScreen";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { useRouter } from "expo-router";
import { colors } from "@/styles/theme";

export default function HelpSupportRoute() {
  const router = useRouter();
  return (
    <View style={styles.container}>
      <ScreenHeader title="Ayuda y soporte" onBack={() => router.back()} />
      <HelpSupportScreen />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
});
