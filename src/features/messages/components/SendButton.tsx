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
}

export function SendButton({ onPress }: SendButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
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
});
