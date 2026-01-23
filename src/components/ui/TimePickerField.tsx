/**
 * TimePickerField Component
 * Campo simple para ingresar hora en formato HH:MM
 */

import React from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TextInputProps,
} from "react-native";
import { Clock } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";

interface TimePickerFieldProps extends Omit<
  TextInputProps,
  "value" | "onChangeText" | "onChange"
> {
  label?: string;
  value: string;
  onChange: (time: string) => void;
  error?: string;
}

export function TimePickerField({
  label,
  value,
  onChange,
  error,
  ...props
}: TimePickerFieldProps) {
  const handleChange = (text: string) => {
    // Auto-format time: 12:30
    let formatted = text.replace(/[^0-9]/g, "");

    if (formatted.length >= 2) {
      formatted = formatted.slice(0, 2) + ":" + formatted.slice(2, 4);
    }

    onChange(formatted.slice(0, 5)); // Limit to HH:MM
  };

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}

      <View style={[styles.inputWrapper, error && styles.inputWrapperError]}>
        <Clock size={20} color={colors.light.text.tertiary} />
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={handleChange}
          placeholder="HH:MM"
          placeholderTextColor={colors.light.text.tertiary}
          keyboardType="number-pad"
          maxLength={5}
          {...props}
        />
      </View>

      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  label: {
    ...typography.variants.label,
    color: colors.light.text.primary,
    marginBottom: spacing[2],
    fontWeight: "600",
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.light.surface.primary,
    borderWidth: 1,
    borderColor: colors.light.border.light,
    borderRadius: spacing.radius.md,
    paddingHorizontal: spacing[4],
    height: 48,
  },
  inputWrapperError: {
    borderColor: colors.semantic.error.main,
  },
  input: {
    flex: 1,
    marginLeft: spacing[3],
    ...typography.variants.body,
    color: colors.light.text.primary,
  },
  error: {
    ...typography.variants.caption,
    color: colors.semantic.error.main,
    marginTop: spacing[1],
  },
});
