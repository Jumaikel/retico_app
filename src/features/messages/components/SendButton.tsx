/**
 * SendButton Component
 * Botón para enviar mensajes
 */

import React from "react";
import { Pressable, StyleSheet } from "react-native";
import { Send } from "lucide-react-native";
import { colors, spacing, shadows } from "@/styles/theme";

interface SendButtonProps {
  onPress?: () => void;
  disabled?: boolean;
}

export function SendButton({ onPress, disabled = false }: SendButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Send size={18} color="***REMOVED***ffffff" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 40,
    height: 40,
    borderRadius: spacing.radius.full,
    backgroundColor: colors.brand.primary,
    alignItems: "center",
    justifyContent: "center",
    ...shadows.md,
  },
  pressed: {
    opacity: 0.9,
  },
  disabled: {
    opacity: 0.5,
    backgroundColor: colors.light.text.tertiary,
  },
});
