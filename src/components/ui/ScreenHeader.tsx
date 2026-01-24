/**
 * ScreenHeader Component
 * Header de pantalla con botón de volver, título y subtítulo opcional
 */

import React from "react";
import { View, Text, StyleSheet, Pressable, ViewStyle } from "react-native";
import { ArrowLeft } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  rightAction?: React.ReactNode;
  style?: ViewStyle;
}

export function ScreenHeader({
  title,
  subtitle,
  onBack,
  rightAction,
  style,
}: ScreenHeaderProps) {
  return (
    <View style={[styles.container, style]}>
      <Pressable
        onPress={onBack}
        style={({ pressed }) => [
          styles.backButton,
          pressed && styles.backButtonPressed,
        ]}
      >
        <ArrowLeft size={24} color={colors.light.text.primary} />
      </Pressable>
      <View style={styles.headerTitleContainer}>
        <Text style={styles.headerTitle}>{title}</Text>
        {subtitle && <Text style={styles.headerSubtitle}>{subtitle}</Text>}
      </View>
      {rightAction ? (
        <View style={styles.rightAction}>{rightAction}</View>
      ) : (
        <View style={styles.headerSpacer} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
    backgroundColor: colors.light.background.primary,
  },
  backButton: {
    marginRight: spacing[3],
    padding: spacing[1],
  },
  backButtonPressed: {
    opacity: 0.6,
  },
  headerTitleContainer: {
    flex: 1,
  },
  headerTitle: {
    ...typography.variants.h3,
    color: colors.light.text.primary,
  },
  headerSubtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
    marginTop: spacing[1],
  },
  rightAction: {
    marginLeft: spacing[2],
  },
  headerSpacer: {
    width: 24,
  },
});
