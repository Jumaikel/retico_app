/**
 * Support Screen
 * Pantalla de soporte
 */

import { View, Text, StyleSheet } from "react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { useRouter } from "expo-router";

export default function SupportScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <ScreenHeader title="Soporte" onBack={() => router.back()} />
      <View style={styles.content}>
        <Text style={styles.description}>Soporte - Por implementar</Text>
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
    justifyContent: "center",
    alignItems: "center",
    padding: spacing[4],
  },
  description: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
  },
});
