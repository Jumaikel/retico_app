/**
 * Ejemplo de Componentes usando el Sistema de Diseño
 * Guía práctica de cómo usar colores, tipografía, espaciado y sombras
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '@/styles/theme';
import { getShadow } from '@/utils/shadowHelper';

// ========== CARD COMPONENT ==========
interface CardProps {
  title: string;
  description: string;
  children?: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({ title, description, children }) => {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.cardDescription}>{description}</Text>
      {children}
    </View>
  );
};

// ========== BUTTON COMPONENT ==========
interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  label, 
  onPress, 
  variant = 'primary',
  size = 'md',
  disabled = false 
}) => {
  return (
    <TouchableOpacity 
      style={[
        styles.button,
        styles[`button_${variant}`],
        styles[`button_${size}`],
        disabled && styles.buttonDisabled
      ]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
    >
      <Text style={[
        styles.buttonText,
        styles[`buttonText_${variant}`],
        styles[`buttonText_${size}`]
      ]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};

// ========== BADGE COMPONENT ==========
interface BadgeProps {
  label: string;
  variant?: 'success' | 'error' | 'warning' | 'info' | 'neutral';
}

export const Badge: React.FC<BadgeProps> = ({ label, variant = 'neutral' }) => {
  return (
    <View style={[styles.badge, styles[`badge_${variant}`]]}>
      <Text style={[styles.badgeText, styles[`badgeText_${variant}`]]}>
        {label}
      </Text>
    </View>
  );
};

// ========== STYLES ==========
const styles = StyleSheet.create({
  // ========== CARD ==========
  card: {
    backgroundColor: colors.light.surface.primary,
    borderRadius: spacing.radius.lg,
    padding: spacing.card.padding,
    marginBottom: spacing[4],
    borderWidth: 1,
    borderColor: colors.light.border.light,
    ...getShadow('md'),
  },
  cardTitle: {
    ...typography.variants.h3,
    color: colors.light.text.primary,
    marginBottom: spacing[2],
  },
  cardDescription: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    lineHeight: typography.lineHeight.relaxed * typography.fontSize.base,
  },

  // ========== BUTTON BASE ==========
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: spacing.radius.md,
    minHeight: spacing.touch.minimum,
    ...getShadow('sm'),
  },
  
  // Button Variants
  button_primary: {
    backgroundColor: colors.brand.primary,
  },
  button_secondary: {
    backgroundColor: colors.light.background.tertiary,
  },
  button_outline: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: colors.brand.primary,
  },
  
  // Button Sizes
  button_sm: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    minHeight: spacing.touch.minimum - 8,
  },
  button_md: {
    paddingHorizontal: spacing[6],
    paddingVertical: spacing[3],
    minHeight: spacing.touch.minimum,
  },
  button_lg: {
    paddingHorizontal: spacing[8],
    paddingVertical: spacing[4],
    minHeight: spacing.touch.comfortable,
  },
  
  // Button Disabled
  buttonDisabled: {
    opacity: 0.5,
  },

  // ========== BUTTON TEXT ==========
  buttonText: {
    ...typography.variants.button,
  },
  buttonText_primary: {
    color: colors.light.text.onPrimary,
  },
  buttonText_secondary: {
    color: colors.light.text.primary,
  },
  buttonText_outline: {
    color: colors.brand.primary,
  },
  buttonText_sm: {
    ...typography.variants.buttonSmall,
  },
  buttonText_md: {
    ...typography.variants.button,
  },
  buttonText_lg: {
    fontSize: typography.fontSize.lg,
    lineHeight: typography.fontSize.lg * typography.lineHeight.normal,
  },

  // ========== BADGE ==========
  badge: {
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    borderRadius: spacing.radius.full,
    alignSelf: 'flex-start',
  },
  badge_success: {
    backgroundColor: colors.semantic.success.bg,
  },
  badge_error: {
    backgroundColor: colors.semantic.error.bg,
  },
  badge_warning: {
    backgroundColor: colors.semantic.warning.bg,
  },
  badge_info: {
    backgroundColor: colors.semantic.info.bg,
  },
  badge_neutral: {
    backgroundColor: colors.light.background.tertiary,
  },

  badgeText: {
    ...typography.variants.labelSmall,
    fontWeight: typography.fontWeight.semibold,
  },
  badgeText_success: {
    color: colors.semantic.success.dark,
  },
  badgeText_error: {
    color: colors.semantic.error.dark,
  },
  badgeText_warning: {
    color: colors.semantic.warning.dark,
  },
  badgeText_info: {
    color: colors.semantic.info.dark,
  },
  badgeText_neutral: {
    color: colors.light.text.secondary,
  },
});

// ========== EJEMPLO DE USO ==========
export const ExampleScreen = () => {
  return (
    <View style={screenStyles.container}>
      <Text style={screenStyles.title}>Sistema de Diseño</Text>
      
      <Card 
        title="Card Example" 
        description="Este es un ejemplo de card usando el sistema de diseño"
      >
        <View style={screenStyles.badges}>
          <Badge label="Activo" variant="success" />
          <Badge label="Pendiente" variant="warning" />
          <Badge label="Error" variant="error" />
        </View>
      </Card>

      <View style={screenStyles.buttons}>
        <Button label="Primary Button" onPress={() => {}} />
        <Button label="Secondary Button" onPress={() => {}} variant="secondary" />
        <Button label="Outline Button" onPress={() => {}} variant="outline" />
        <Button label="Small Button" onPress={() => {}} size="sm" />
        <Button label="Disabled Button" onPress={() => {}} disabled />
      </View>
    </View>
  );
};

const screenStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
    padding: spacing.screen.horizontal,
  },
  title: {
    ...typography.variants.h1,
    color: colors.light.text.primary,
    marginVertical: spacing[6],
  },
  badges: {
    flexDirection: 'row',
    gap: spacing[2],
    marginTop: spacing[4],
    flexWrap: 'wrap',
  },
  buttons: {
    gap: spacing[3],
  },
});
