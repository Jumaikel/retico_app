/**
 * InfoRow Component
 * Fila de información con icono, título y valor
 */

import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ViewStyle,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing, typography } from "@/styles/theme";

interface InfoRowProps {
  icon: keyof typeof Ionicons.glyphMap;
  iconColor?: string;
  label: string;
  value: string;
  onPress?: () => void;
  style?: ViewStyle;
}

export function InfoRow({
  icon,
  iconColor = colors.brand.primary,
  label,
  value,
  onPress,
  style,
}: InfoRowProps) {
  const Container = onPress ? TouchableOpacity : View;

  return (
    <Container
      style={[styles.container, style]}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <View
        style={[styles.iconContainer, { backgroundColor: `${iconColor}15` }]}
      >
        <Ionicons name={icon} size={20} color={iconColor} />
      </View>
      <View style={styles.content}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{value}</Text>
      </View>
      {onPress && (
        <Ionicons
          name="chevron-forward"
          size={20}
          color={colors.light.text.tertiary}
        />
      )}
    </Container>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing[3],
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing[3],
  },
  content: {
    flex: 1,
  },
  label: {
    ...typography.variants.label,
    color: colors.light.text.secondary,
    marginBottom: 2,
  },
  value: {
    ...typography.variants.body,
    color: colors.light.text.primary,
  },
});
