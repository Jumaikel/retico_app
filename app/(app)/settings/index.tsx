/**
 * Settings Screen
 * Configuración de la aplicación
 */

import { View, Text, StyleSheet } from "react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { useRouter } from "expo-router";

export default function SettingsScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <ScreenHeader title="Configuración" onBack={() => router.back()} />
      <View style={styles.content}>
        <Text style={styles.description}>
          Ajustes de la app - Por implementar
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.screen.horizontal,
    paddingTop: spacing[6],
  },
  description: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
  },
});
