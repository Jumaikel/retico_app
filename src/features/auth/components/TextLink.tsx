/**
 * TextLink Component
 * Texto clickeable estilo link
 */

import React from "react";
import { Text, Pressable, StyleSheet, TextStyle } from "react-native";
import { colors, typography } from "@/styles/theme";

interface TextLinkProps {
  children: React.ReactNode;
  onPress?: () => void;
  inline?: boolean;
  style?: TextStyle;
}

export function TextLink({
  children,
  onPress,
  inline = false,
  style,
}: TextLinkProps) {
  if (inline) {
    return (
      <Text onPress={onPress} style={[styles.linkText, style]}>
        {children}
      </Text>
    );
  }

  return (
    <Pressable onPress={onPress}>
      <Text style={[styles.linkText, style]}>{children}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  linkText: {
    ...typography.variants.caption,
    color: colors.brand.primary,
    fontWeight: "600",
  },
});
