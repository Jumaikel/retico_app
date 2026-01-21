/**
 * PlayerProfileHeaderCard Component
 * Card superior del perfil con avatar, nombre, fecha y rating
 * Sin NativeWind - usa StyleSheet con design system
 */

import React from "react";
import { View, Text, StyleSheet, Image } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import {
  colors,
  spacing,
  typography,
  shadows,
  gradients,
} from "@/styles/theme";
import { PlayerRating } from "./PlayerRating";

interface PlayerProfileHeaderCardProps {
  avatarUrl?: string | null;
  initials: string;
  fullName: string;
  memberSince: string;
  rating: number;
}

export function PlayerProfileHeaderCard({
  avatarUrl,
  initials,
  fullName,
  memberSince,
  rating,
}: PlayerProfileHeaderCardProps) {
  const renderAvatar = () => {
    if (avatarUrl) {
      return <Image source={{ uri: avatarUrl }} style={styles.avatarImage} />;
    }

    return (
      <LinearGradient
        colors={gradients.primary.colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.avatarGradient}
      >
        <Text style={styles.avatarText}>{initials}</Text>
      </LinearGradient>
    );
  };

  return (
    <View style={styles.card}>
      <View style={styles.content}>
        {renderAvatar()}
        <View style={styles.infoContainer}>
          <Text style={styles.name}>{fullName}</Text>
          <Text style={styles.memberSince}>{memberSince}</Text>
        </View>
        {rating > 0 && <PlayerRating rating={rating} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.light.background.primary,
    borderRadius: spacing[6],
    marginHorizontal: spacing[4],
    marginTop: spacing[4],
    ...shadows.sm,
  },
  content: {
    alignItems: "center",
    gap: spacing[4],
    paddingVertical: spacing[8],
    paddingHorizontal: spacing[4],
  },
  avatarImage: {
    width: 112,
    height: 112,
    borderRadius: 56,
  },
  avatarGradient: {
    width: 112,
    height: 112,
    borderRadius: 56,
    alignItems: "center",
    justifyContent: "center",
    ...shadows.md,
  },
  avatarText: {
    color: colors.light.text.onPrimary,
    fontSize: 36,
    fontWeight: "700",
  },
  infoContainer: {
    alignItems: "center",
    gap: spacing[1],
  },
  name: {
    fontSize: typography.fontSize.xl,
    fontWeight: "700",
    color: colors.light.text.primary,
  },
  memberSince: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
  },
});
