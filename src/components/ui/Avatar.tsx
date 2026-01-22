/**
 * Avatar Component
 * Avatar circular para usuarios/equipos
 */

import React from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ViewStyle,
  ImageStyle,
} from "react-native";
import { colors, typography } from "@/styles/theme";

type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";

interface AvatarProps {
  uri?: string | null;
  name?: string;
  size?: AvatarSize;
  style?: ViewStyle;
}

const SIZES: Record<AvatarSize, number> = {
  xs: 24,
  sm: 32,
  md: 40,
  lg: 56,
  xl: 80,
};

const FONT_SIZES: Record<AvatarSize, number> = {
  xs: 10,
  sm: 12,
  md: 14,
  lg: 20,
  xl: 28,
};

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function getBackgroundColor(name: string): string {
  const colorPalette = [
    "***REMOVED***FF6B6B",
    "***REMOVED***4ECDC4",
    "***REMOVED***45B7D1",
    "***REMOVED***96CEB4",
    "***REMOVED***FFEAA7",
    "***REMOVED***DDA0DD",
    "***REMOVED***98D8C8",
    "***REMOVED***F7DC6F",
    "***REMOVED***BB8FCE",
    "***REMOVED***85C1E9",
  ];
  const index = name.charCodeAt(0) % colorPalette.length;
  return colorPalette[index];
}

export function Avatar({ uri, name = "", size = "md", style }: AvatarProps) {
  const sizeValue = SIZES[size];
  const fontSize = FONT_SIZES[size];

  if (uri) {
    const imageStyle: ImageStyle = {
      width: sizeValue,
      height: sizeValue,
      borderRadius: sizeValue / 2,
      backgroundColor: colors.light.background.tertiary,
    };
    return <Image source={{ uri }} style={imageStyle} />;
  }

  return (
    <View
      style={[
        styles.placeholder,
        {
          width: sizeValue,
          height: sizeValue,
          borderRadius: sizeValue / 2,
          backgroundColor: getBackgroundColor(name),
        },
        style,
      ]}
    >
      <Text style={[styles.initials, { fontSize }]}>{getInitials(name)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  placeholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  initials: {
    ...typography.variants.button,
    color: colors.light.surface.primary,
  },
});
