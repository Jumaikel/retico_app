/**
 * Create Team Screen
 * Crear nuevo equipo
 */

import { View, Text, StyleSheet } from "react-native";
import { colors, spacing, typography } from "@/styles/theme";

export default function CreateTeamScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Crear Equipo</Text>
      <Text style={styles.description}>
        Formulario de nuevo equipo - Por implementar
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
    paddingHorizontal: spacing.screen.horizontal,
    paddingTop: spacing[8],
  },
  title: {
    ...typography.variants.h2,
    color: colors.light.text.primary,
    marginBottom: spacing[4],
  },
  description: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
  },
});
