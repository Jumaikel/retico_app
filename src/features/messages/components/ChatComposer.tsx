/**
 * ChatComposer Component
 * Compositor de mensajes con input y botones
 */

import React from "react";
import { View, TextInput, Pressable, StyleSheet } from "react-native";
import { Smile } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { AttachButton } from "./AttachButton";
import { SendButton } from "./SendButton";

interface ChatComposerProps {
  value: string;
  onChangeText: (value: string) => void;
  onSend: () => void;
  onAttach: () => void;
}

export function ChatComposer({
  value,
  onChangeText,
  onSend,
  onAttach,
}: ChatComposerProps) {
  return (
    <View style={styles.container}>
      <AttachButton onPress={onAttach} />
      <View style={styles.inputWrapper}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder="Escribe un mensaje..."
          placeholderTextColor={colors.light.text.tertiary}
          style={styles.input}
          returnKeyType="send"
          onSubmitEditing={onSend}
          multiline
        />
        <Pressable style={styles.emojiButton}>
          <Smile size={18} color={colors.light.text.tertiary} />
        </Pressable>
      </View>
      <SendButton onPress={onSend} />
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
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    gap: spacing[2],
  },
  input: {
    flex: 1,
    fontSize: typography.fontSize.md,
    color: colors.light.text.primary,
    maxHeight: 100,
  },
  emojiButton: {
    width: 36,
    height: 36,
    borderRadius: spacing.radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
});
