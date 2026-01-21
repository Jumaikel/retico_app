/**
 * Profile Screen (Admin Tab)
 * Perfil del administrador
 */

import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '@/styles/theme';
import { Header } from '@/components/layout/Header';

export default function AdminProfileScreen() {
  return (
    <View style={styles.container}>
      <Header title="Perfil" context="admin" />
      <View style={styles.content}>
        <Text style={styles.title}>Perfil</Text>
        <Text style={styles.description}>
          Perfil del administrador - Por implementar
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
