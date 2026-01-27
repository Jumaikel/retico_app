/**
 * Input Component
 * Campo de entrada reutilizable con label, icono y manejo de errores
 */

import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TextInputProps,
  Pressable,
} from "react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { Eye, EyeOff } from "lucide-react-native";

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  left?: React.ReactNode;
  secureTextEntry?: boolean;
}

export function Input({
  label,
  error,
  left,
  style,
  secureTextEntry,
  ...props
}: InputProps) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const isSecure = secureTextEntry && !isPasswordVisible;

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}

      <View style={[styles.inputWrapper, error && styles.inputWrapperError]}>
        {left && <View style={styles.leftIcon}>{left}</View>}
        <TextInput
          style={[styles.input, style]}
          placeholderTextColor={colors.light.text.tertiary}
          secureTextEntry={isSecure}
          {...props}
        />
        {secureTextEntry && (
          <Pressable
            style={styles.rightIcon}
            onPress={() => setIsPasswordVisible(!isPasswordVisible)}
          >
            {isPasswordVisible ? (
              <EyeOff size={20} color={colors.light.text.tertiary} />
            ) : (
              <Eye size={20} color={colors.light.text.tertiary} />
            )}
          </Pressable>
        )}
      </View>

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
  leftIcon: {
    marginRight: spacing[3],
    opacity: 0.6,
  },
  input: {
    flex: 1,
    ...typography.variants.body,
    color: colors.light.text.primary,
  },
  error: {
    ...typography.variants.caption,
    color: colors.semantic.error.main,
    marginTop: spacing[1],
  },
  rightIcon: {
    marginLeft: spacing[3],
    opacity: 0.6,
  },
});
