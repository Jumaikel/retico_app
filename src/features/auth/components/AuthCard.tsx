/**
 * AuthCard Component
 * Tarjeta contenedora para pantallas de autenticación
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { colors, spacing } from '@/styles/theme';
import { getShadow } from '@/utils/shadowHelper';

interface AuthCardProps {
  children: React.ReactNode;
}

export function AuthCard({ children }: AuthCardProps) {
  return <View style={styles.card}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.light.surface.primary,
    borderRadius: spacing.radius.xl,
    padding: spacing[6],
    borderWidth: 1,
    borderColor: colors.light.border.light,
    ...getShadow('sm'),
  },
});
