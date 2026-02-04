/**
 * SearchBar Component
 * Barra de búsqueda reutilizable con icono y botón de limpiar
 */

import React from "react";
import {
  View,
  TextInput,
  StyleSheet,
  Pressable,
  TextInputProps,
} from "react-native";
import { Search, X } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";

interface SearchBarProps extends Omit<
  TextInputProps,
  "value" | "onChangeText"
> {
  value: string;
  onChangeText: (text: string) => void;
  onClear?: () => void;
  containerStyle?: any;
}

export function SearchBar({
  value,
  onChangeText,
  onClear,
  placeholder = "Buscar...",
  containerStyle,
  ...props
}: SearchBarProps) {
  const handleClear = () => {
    onChangeText("");
    onClear?.();
  };

  return (
    <View style={[styles.container, containerStyle]}>
      <View style={styles.searchIcon}>
        <Search size={20} color={colors.light.text.tertiary} />
      </View>

      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.light.text.tertiary}
        returnKeyType="search"
        autoCapitalize="none"
        autoCorrect={false}
        {...props}
      />

      {value.length > 0 && (
        <Pressable
          style={styles.clearButton}
          onPress={handleClear}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <X size={20} color={colors.light.text.tertiary} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.light.surface.primary,
    borderWidth: 1,
    borderColor: colors.light.border.light,
    borderRadius: spacing.radius.md,
    paddingHorizontal: spacing[4],
    height: 48,
  },
  searchIcon: {
    marginRight: spacing[3],
    opacity: 0.6,
  },
  input: {
    flex: 1,
    ...typography.variants.body,
    color: colors.light.text.primary,
    paddingVertical: 0,
  },
  clearButton: {
    marginLeft: spacing[2],
    padding: spacing[1],
  },
});
