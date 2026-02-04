/**
 * ChatComposerSimple Component
 * Compositor de mensajes solo texto (sin adjuntos)
 */

import React from "react";
import { View, TextInput, StyleSheet, ActivityIndicator, Text } from "react-native";
import { AlertTriangle } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { SendButton } from "./SendButton";

interface ChatComposerSimpleProps {
  value: string;
  onChangeText: (value: string) => void;
  onSend: () => void;
  isSending?: boolean;
  placeholder?: string;
  maxLength?: number;
  hasOffensive?: boolean;
  moderationLoading?: boolean;
}

export function ChatComposerSimple({
  value,
  onChangeText,
  onSend,
  isSending = false,
  placeholder = "Escribe un mensaje...",
  maxLength = 1000,
  hasOffensive = false,
  moderationLoading = false,
}: ChatComposerSimpleProps) {
  const canSend = value.trim().length > 0 && !isSending;

  return (
    <View style={styles.container}>
      {/* Advertencia de contenido ofensivo */}
      {hasOffensive && (
        <View style={styles.warningBanner}>
          <AlertTriangle size={16} color={colors.semantic.warning.main} />
          <Text style={styles.warningText}>
            Lenguaje inapropiado detectado. Se censurará automáticamente.
          </Text>
        </View>
      )}

      <View style={styles.composerRow}>
        <View style={[styles.inputWrapper, hasOffensive && styles.inputWarning]}>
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
          {moderationLoading && (
            <ActivityIndicator
              size="small"
              color={colors.light.text.tertiary}
              style={styles.moderationLoader}
            />
          )}
        </View>
        {isSending ? (
          <View style={styles.sendingContainer}>
            <ActivityIndicator size="small" color={colors.brand.primary} />
          </View>
        ) : (
          <SendButton onPress={onSend} disabled={!canSend} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
    borderTopColor: colors.light.border.light,
    backgroundColor: colors.light.background.primary,
  },
  warningBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    backgroundColor: colors.semantic.warning.light,
    borderBottomWidth: 1,
    borderBottomColor: colors.semantic.warning.main,
  },
  warningText: {
    flex: 1,
    fontSize: typography.fontSize.xs,
    color: colors.semantic.warning.dark,
    lineHeight: 16,
  },
  composerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[3],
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
  inputWarning: {
    borderColor: colors.semantic.warning.main,
    borderWidth: 2,
  },
  moderationLoader: {
    marginLeft: spacing[2],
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
