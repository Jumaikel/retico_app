/**
 * FilterButton
 * Botón de filtro con badge indicator cuando hay filtros activos
 */

import React from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { Filter } from "lucide-react-native";
import { colors, spacing } from "@/styles/theme";

interface FilterButtonProps {
  hasActiveFilters: boolean;
  onPress: () => void;
}

export function FilterButton({ hasActiveFilters, onPress }: FilterButtonProps) {
  return (
    <Pressable onPress={onPress} style={styles.button}>
      <View style={styles.iconContainer}>
        <Filter
          size={22}
          color={
            hasActiveFilters
              ? colors.brand.primary
              : colors.light.text.secondary
          }
          strokeWidth={2}
        />
        {hasActiveFilters && <View style={styles.badge} />}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    padding: spacing[2],
    marginRight: spacing[1],
  },
  iconContainer: {
    position: "relative",
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.brand.primary,
    borderWidth: 1.5,
    borderColor: colors.light.background.primary,
  },
});
