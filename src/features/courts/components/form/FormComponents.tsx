/**
 * Form Components
 * Componentes reutilizables para formularios
 */

import React from "react";
import { View, Text, StyleSheet, Pressable, Animated } from "react-native";
import type { LucideIcon } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";

/**
 * SectionTitle
 * Título de sección con icono opcional
 */
interface SectionTitleProps {
  icon?: LucideIcon;
  title: string;
}

export function SectionTitle({ icon: Icon, title }: SectionTitleProps) {
  return (
    <View style={styles.sectionTitle}>
      {Icon && <Icon size={20} color={colors.brand.primary} />}
      <Text style={styles.sectionTitleText}>{title}</Text>
    </View>
  );
}

/**
 * FieldLabel
 * Etiqueta de campo con indicador de requerido y error
 */
interface FieldLabelProps {
  label: string;
  required?: boolean;
  error?: string;
}

export function FieldLabel({ label, required, error }: FieldLabelProps) {
  return (
    <View style={styles.fieldLabelContainer}>
      <Text style={styles.fieldLabel}>
        {label}
        {required && <Text style={styles.required}> *</Text>}
      </Text>
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

/**
 * ToggleRow
 * Fila con switch personalizado
 */
interface ToggleRowProps {
  title: string;
  description?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
}

export function ToggleRow({
  title,
  description,
  value,
  onValueChange,
}: ToggleRowProps) {
  const translateX = React.useRef(new Animated.Value(value ? 24 : 0)).current;

  React.useEffect(() => {
    Animated.spring(translateX, {
      toValue: value ? 24 : 0,
      useNativeDriver: true,
      friction: 5,
    }).start();
  }, [value, translateX]);

  return (
    <Pressable style={styles.toggleRow} onPress={() => onValueChange(!value)}>
      <View style={styles.toggleTextContainer}>
        <Text style={styles.toggleTitle}>{title}</Text>
        {description && (
          <Text style={styles.toggleDescription}>{description}</Text>
        )}
      </View>
      <View style={[styles.toggleTrack, value && styles.toggleTrackActive]}>
        <Animated.View
          style={[styles.toggleThumb, { transform: [{ translateX }] }]}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    marginBottom: spacing[3],
  },
  sectionTitleText: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.light.text.primary,
  },
  fieldLabelContainer: {
    marginBottom: spacing[2],
  },
  fieldLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.light.text.primary,
  },
  required: {
    color: colors.semantic.error.main,
  },
  errorText: {
    fontSize: typography.fontSize.xs,
    color: colors.semantic.error.main,
    marginTop: spacing[1],
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: spacing[3],
  },
  toggleTextContainer: {
    flex: 1,
    marginRight: spacing[3],
  },
  toggleTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.light.text.primary,
    marginBottom: spacing[1],
  },
  toggleDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
  },
  toggleTrack: {
    width: 56,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.light.border.medium,
    padding: 4,
  },
  toggleTrackActive: {
    backgroundColor: colors.brand.primary,
  },
  toggleThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.light.background.primary,
  },
});
