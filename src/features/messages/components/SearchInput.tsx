/**
 * SearchInput Component
 * Input de búsqueda para chats
 */

import React from "react";
import { View, TextInput, StyleSheet, ViewStyle } from "react-native";
import { Search } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";

interface SearchInputProps {
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  style?: ViewStyle;
}

export function SearchInput({
  value,
  onChangeText,
  placeholder = "Buscar conversaciones...",
  style,
}: SearchInputProps) {
  return (
    <View style={[styles.container, style]}>
      <Search size={18} color={colors.light.text.tertiary} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.light.text.tertiary}
        style={styles.input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    backgroundColor: colors.light.surface.primary,
    borderWidth: 1,
    borderColor: colors.light.border.light,
    borderRadius: spacing.radius.lg,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
  },
  input: {
    flex: 1,
    color: colors.light.text.primary,
    fontSize: typography.fontSize.md,
  },
});
