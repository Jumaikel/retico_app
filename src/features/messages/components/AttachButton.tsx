/**
 * AttachButton Component
 * Botón para adjuntar archivos
 */

import React from "react";
import { Pressable, StyleSheet } from "react-native";
import { Paperclip } from "lucide-react-native";
import { colors, spacing, shadows } from "@/styles/theme";

interface AttachButtonProps {
  onPress?: () => void;
}

export function AttachButton({ onPress }: AttachButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Paperclip size={18} color={colors.light.text.secondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 40,
    height: 40,
    borderRadius: spacing.radius.full,
    backgroundColor: colors.light.background.primary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.light.border.light,
    ...shadows.sm,
  },
  pressed: {
    opacity: 0.85,
  },
});
