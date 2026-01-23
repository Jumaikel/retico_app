/**
 * TextField Component
 * Campo de texto reutilizable con label y manejo de errores
 */

import React from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TextInputProps,
} from "react-native";
import { colors, spacing, typography } from "@/styles/theme";

interface TextFieldProps extends TextInputProps {
  label?: string;
  error?: string;
}

export function TextField({ label, error, style, ...props }: TextFieldProps) {
  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}

      <TextInput
        style={[
          styles.input,
          error && styles.inputError,
          props.multiline && styles.inputMultiline,
          style,
        ]}
        placeholderTextColor={colors.light.text.tertiary}
        {...props}
      />

      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  label: {
    ...typography.variants.label,
    color: colors.light.text.primary,
    marginBottom: spacing[2],
    fontWeight: "600",
  },
  input: {
    backgroundColor: colors.light.surface.primary,
    borderWidth: 1,
    borderColor: colors.light.border.light,
    borderRadius: spacing.radius.md,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    ...typography.variants.body,
    color: colors.light.text.primary,
    minHeight: 48,
  },
  inputMultiline: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  inputError: {
    borderColor: colors.semantic.error.main,
  },
  error: {
    ...typography.variants.caption,
    color: colors.semantic.error.main,
    marginTop: spacing[1],
  },
});
