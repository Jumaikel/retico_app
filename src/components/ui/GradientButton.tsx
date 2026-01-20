/**
 * GradientButton Component
 * Botón con gradiente usando el sistema de diseño
 */

import React from 'react';
import { Pressable, Text, StyleSheet, ActivityIndicator, PressableProps } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, typography, gradients } from '@/styles/theme';

interface GradientButtonProps extends PressableProps {
  children: React.ReactNode;
  loading?: boolean;
  gradientColors?: readonly string[];
  size?: 'default' | 'sm' | 'lg';
}

export function GradientButton({
  children,
  loading = false,
  gradientColors,
  size = 'default',
  disabled,
  ...props
}: GradientButtonProps) {
  const colors = gradientColors || gradients.primary.colors;
  const sizeStyle = sizeStyles[size];
  const isDisabled = disabled || loading;

  return (
    <LinearGradient
      colors={colors as any}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.gradient, sizeStyle, isDisabled && styles.disabled]}
    >
      <Pressable
        disabled={isDisabled}
        style={styles.pressable}
        {...props}
      >
        {loading ? (
          <ActivityIndicator color="***REMOVED***ffffff" />
        ) : (
          <Text style={[styles.text, size === 'lg' && styles.textLg]}>
            {children}
          </Text>
        )}
      </Pressable>
    </LinearGradient>
  );
}

const sizeStyles = StyleSheet.create({
  default: {
    height: 48,
  },
  sm: {
    height: 40,
  },
  lg: {
    height: 56,
  },
});

const styles = StyleSheet.create({
  gradient: {
    borderRadius: spacing.radius.md,
    overflow: 'hidden',
  },
  pressable: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing[6],
  },
  text: {
    ...typography.variants.button,
    color: '***REMOVED***ffffff',
    fontWeight: '600',
  },
  textLg: {
    fontSize: 16,
  },
  disabled: {
    opacity: 0.5,
  },
});
