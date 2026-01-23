/**
 * ChatComposerSimple Component
 * Compositor de mensajes solo texto (sin adjuntos)
 */

import React from "react";
import { View, TextInput, StyleSheet, ActivityIndicator } from "react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { SendButton } from "./SendButton";

interface ChatComposerSimpleProps {
  value: string;
  onChangeText: (value: string) => void;
  onSend: () => void;
  isSending?: boolean;
  placeholder?: string;
  maxLength?: number;
}

export function ChatComposerSimple({
  value,
  onChangeText,
  onSend,
  isSending = false,
  placeholder = "Escribe un mensaje...",
  maxLength = 1000,
}: ChatComposerSimpleProps) {
  const canSend = value.trim().length > 0 && !isSending;

  return (
    <View style={styles.container}>
      <View style={styles.inputWrapper}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.light.text.tertiary}
          style={styles.input}
          returnKeyType="send"
          onSubmitEditing={canSend ? onSend : undefined}
          multiline
          maxLength={maxLength}
          editable={!isSending}
        />
      </View>
      {isSending ? (
        <View style={styles.sendingContainer}>
          <ActivityIndicator size="small" color={colors.brand.primary} />
        </View>
      ) : (
        <SendButton onPress={onSend} disabled={!canSend} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[3],
    borderTopWidth: 1,
    borderTopColor: colors.light.border.light,
    backgroundColor: colors.light.background.primary,
  },
  inputWrapper: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.light.surface.secondary,
    borderWidth: 1,
    borderColor: colors.light.border.light,
    borderRadius: spacing.radius.full,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
  },
  input: {
    flex: 1,
    fontSize: typography.fontSize.md,
    color: colors.light.text.primary,
    maxHeight: 100,
    minHeight: 40,
  },
  sendingContainer: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
});
