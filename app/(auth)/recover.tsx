/**
 * Recover Password Screen
 * Pantalla de recuperación de contraseña
 */

import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '@/styles/theme';

export default function RecoverScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Recuperar Contraseña</Text>
      <Text style={styles.description}>
        Ingresa tu email para recuperar tu contraseña
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
    paddingHorizontal: spacing.screen.horizontal,
    justifyContent: 'center',
  },
  title: {
    ...typography.variants.h1,
    color: colors.light.text.primary,
    marginBottom: spacing[4],
  },
  description: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
  },
});
