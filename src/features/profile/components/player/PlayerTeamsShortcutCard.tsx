/**
 * PlayerTeamsShortcutCard Component
 * Card azul "Mis Equipos" con gradiente y botón "Ver todos"
 * Sin NativeWind - usa StyleSheet con design system
 */

import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { Users, ChevronRight } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import {
  colors,
  spacing,
  typography,
  shadows,
  gradients,
} from "@/styles/theme";

interface PlayerTeamsShortcutCardProps {
  teamsCount: number;
  onPress?: () => void;
}

export function PlayerTeamsShortcutCard({
  teamsCount,
  onPress,
}: PlayerTeamsShortcutCardProps) {
  return (
    <View style={styles.container}>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [styles.pressable, pressed && styles.pressed]}
      >
        <LinearGradient
          colors={gradients.primary.colors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradient}
        >
          <View style={styles.content}>
            <View style={styles.iconContainer}>
              <Users size={24} color={colors.light.text.onPrimary} />
            </View>
            <View style={styles.textContainer}>
              <Text style={styles.title}>Mis Equipos</Text>
              <Text style={styles.subtitle}>
                {teamsCount} {teamsCount === 1 ? "equipo" : "equipos"}
              </Text>
            </View>
            <ChevronRight size={20} color={colors.light.text.onPrimary} />
          </View>
        </LinearGradient>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: spacing[3],
    marginTop: spacing[4],
  },
  pressable: {
    borderRadius: spacing[6],
    overflow: "hidden",
  },
  pressed: {
    opacity: 0.9,
  },
  gradient: {
    borderRadius: spacing[6],
    ...shadows.sm,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing[4],
    paddingHorizontal: spacing[4],
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: spacing[2],
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing[3],
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: typography.fontSize.lg,
    fontWeight: "700",
    color: colors.light.text.onPrimary,
  },
  subtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.onPrimary,
    marginTop: 2,
    opacity: 0.9,
  },
});
