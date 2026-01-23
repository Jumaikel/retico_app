/**
 * Avatar Component
 * Avatar circular con iniciales, imagen y estado online
 */

import React from "react";
import { View, Text, StyleSheet, ViewStyle, Image } from "react-native";
import { colors } from "@/styles/theme";

interface AvatarProps {
  initials: string;
  imageUrl?: string;
  size?: number;
  online?: boolean;
  style?: ViewStyle;
}

export function Avatar({
  initials,
  imageUrl,
  size = 40,
  online,
  style,
}: AvatarProps) {
  return (
    <View style={[styles.container, { width: size, height: size }, style]}>
      {imageUrl ? (
        <Image
          source={{ uri: imageUrl }}
          style={[
            styles.image,
            { width: size, height: size, borderRadius: size / 2 },
          ]}
        />
      ) : (
        <Text style={[styles.text, { fontSize: size * 0.4 }]}>{initials}</Text>
      )}
      {online && <View style={styles.onlineDot} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 9999,
    backgroundColor: "***REMOVED***eff6ff",
    borderWidth: 1,
    borderColor: "***REMOVED***dbeafe",
    alignItems: "center",
    justifyContent: "center",
  },
  image: {
    resizeMode: "cover",
  },
  text: {
    color: colors.brand.primary,
    fontWeight: "700",
  },
  onlineDot: {
    position: "absolute",
    bottom: -2,
    right: -2,
    width: 12,
    height: 12,
    borderRadius: 9999,
    backgroundColor: colors.semantic.success.main,
    borderWidth: 2,
    borderColor: colors.light.background.primary,
  },
});
