/**
 * Create Proposal Screen
 * Crear nueva propuesta de juego
 */

import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '@/styles/theme';

export default function CreateProposalScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Crear Propuesta</Text>
      <Text style={styles.description}>
        Formulario de nueva propuesta - Por implementar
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
