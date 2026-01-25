/**
 * ViewToggle Component
 * Componente para cambiar entre vista de mapa y lista
 */

import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { Map, List } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import type { ViewMode } from "../types";

interface ViewToggleProps {
  viewMode: ViewMode;
  onToggle: (mode: ViewMode) => void;
}

export function ViewToggle({ viewMode, onToggle }: ViewToggleProps) {
  return (
    <View style={styles.container}>
      <View style={styles.toggleContainer}>
        <Pressable
          style={[
            styles.toggleButton,
            viewMode === "map" && styles.toggleButtonActive,
          ]}
          onPress={() => onToggle("map")}
        >
          <Map
            size={20}
            color={
              viewMode === "map"
                ? colors.light.background.primary
                : colors.light.text.secondary
            }
          />
          <Text
            style={[
              styles.toggleText,
              viewMode === "map" && styles.toggleTextActive,
            ]}
          >
            Mapa
          </Text>
        </Pressable>

        <Pressable
          style={[
            styles.toggleButton,
            viewMode === "list" && styles.toggleButtonActive,
          ]}
          onPress={() => onToggle("list")}
        >
          <List
            size={20}
            color={
              viewMode === "list"
                ? colors.light.background.primary
                : colors.light.text.secondary
            }
          />
          <Text
            style={[
              styles.toggleText,
              viewMode === "list" && styles.toggleTextActive,
            ]}
          >
            Lista
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.light.background.primary,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
  },
  toggleContainer: {
    flexDirection: "row",
    backgroundColor: colors.light.background.secondary,
    borderRadius: 12,
    padding: spacing[1],
  },
  toggleButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[3],
    borderRadius: 10,
    gap: spacing[2],
  },
  toggleButtonActive: {
    backgroundColor: colors.brand.primary,
  },
  toggleText: {
    fontSize: typography.fontSize.sm,
    fontWeight: "600",
    color: colors.light.text.secondary,
  },
  toggleTextActive: {
    color: colors.light.background.primary,
  },
});
