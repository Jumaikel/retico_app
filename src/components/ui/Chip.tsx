/**
 * Chip Component
 * Componente para filtros y tags seleccionables
 */

import React from "react";
import { TouchableOpacity, Text, StyleSheet, ViewStyle } from "react-native";
import { colors, spacing, typography } from "@/styles/theme";

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  disabled?: boolean;
  style?: ViewStyle;
}

export function Chip({
  label,
  selected = false,
  onPress,
  disabled = false,
  style,
}: ChipProps) {
  return (
    <TouchableOpacity
      style={[
        styles.container,
        selected && styles.selected,
        disabled && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
    >
      <Text
        style={[styles.label, selected && styles.labelSelected]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    backgroundColor: colors.light.surface.primary,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.light.border.medium,
    marginRight: spacing[2],
    marginBottom: spacing[2],
  },
  selected: {
    backgroundColor: colors.brand.primary,
    borderColor: colors.brand.primary,
  },
  disabled: {
    opacity: 0.5,
  },
  label: {
    ...typography.variants.label,
    color: colors.light.text.secondary,
  },
  labelSelected: {
    color: colors.light.surface.primary,
  },
});
