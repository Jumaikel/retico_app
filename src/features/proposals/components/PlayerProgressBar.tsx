/**
 * PlayerProgressBar
 * Barra de progreso visual para mostrar jugadores confirmados vs máximo
 *
 * Muestra:
 * - Barra de progreso con porcentaje visual
 * - Contador de jugadores confirmados / máximo
 * - Estados visuales: normal, lleno, confirmado
 * - Opción de editar (solo para organizador)
 */

import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing, typography } from "@/styles/theme";

interface PlayerProgressBarProps {
  /** Número de jugadores confirmados */
  confirmedPlayers: number;
  /** Número máximo de jugadores */
  maxPlayers: number;
  /** Si el reto está confirmado */
  isConfirmed?: boolean;
  /** Si el usuario es organizador (puede editar) */
  isOrganizer?: boolean;
  /** Callback para editar jugadores confirmados */
  onEdit?: () => void;
  /** Mostrar etiqueta compacta */
  compact?: boolean;
}

export function PlayerProgressBar({
  confirmedPlayers,
  maxPlayers,
  isConfirmed = false,
  isOrganizer = false,
  onEdit,
  compact = false,
}: PlayerProgressBarProps) {
  const progress = Math.min(confirmedPlayers / maxPlayers, 1);
  const isFull = confirmedPlayers >= maxPlayers;

  // Animated value for progress bar width
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(progressAnim, {
      toValue: progress,
      useNativeDriver: false,
      friction: 8,
      tension: 40,
    }).start();
  }, [progress, progressAnim]);

  // Determine color based on state
  const getProgressColor = () => {
    if (isConfirmed) return colors.semantic.success.dark;
    if (isFull) return colors.semantic.warning.dark;
    return colors.brand.primary;
  };

  const getBgColor = () => {
    if (isConfirmed) return colors.semantic.success.bg;
    if (isFull) return colors.semantic.warning.bg;
    return colors.brand.primaryLight;
  };

  const animatedWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <View
          style={[styles.progressBarSmall, { backgroundColor: getBgColor() }]}
        >
          <Animated.View
            style={[
              styles.progressFillSmall,
              { backgroundColor: getProgressColor(), width: animatedWidth },
            ]}
          />
        </View>
        <Text style={[styles.compactText, { color: getProgressColor() }]}>
          {confirmedPlayers}/{maxPlayers}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.labelContainer}>
          <Ionicons
            name={isConfirmed ? "checkmark-circle" : "people"}
            size={18}
            color={getProgressColor()}
          />
          <Text style={styles.label}>
            {isConfirmed ? "Reto confirmado" : "Jugadores confirmados"}
          </Text>
        </View>
        <View style={styles.countContainer}>
          <Text style={[styles.count, { color: getProgressColor() }]}>
            {confirmedPlayers}
          </Text>
          <Text style={styles.maxCount}>/ {maxPlayers}</Text>
          {isOrganizer && !isConfirmed && onEdit && (
            <TouchableOpacity
              onPress={onEdit}
              style={styles.editButton}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons
                name="create-outline"
                size={18}
                color={colors.brand.primary}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={[styles.progressBar, { backgroundColor: getBgColor() }]}>
        <Animated.View
          style={[
            styles.progressFill,
            { backgroundColor: getProgressColor(), width: animatedWidth },
          ]}
        />
      </View>

      {/* Status message */}
      {isFull && !isConfirmed && (
        <View style={styles.statusMessage}>
          <Ionicons
            name="information-circle"
            size={16}
            color={colors.semantic.warning.dark}
          />
          <Text style={styles.statusText}>
            ¡Cupo completo! Confirma el reto para proceder.
          </Text>
        </View>
      )}

      {isConfirmed && (
        <View style={styles.statusMessage}>
          <Ionicons
            name="checkmark-circle"
            size={16}
            color={colors.semantic.success.dark}
          />
          <Text
            style={[styles.statusText, { color: colors.semantic.success.dark }]}
          >
            El reto ha sido confirmado
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.light.background.primary,
    borderRadius: spacing.radius.md,
    padding: spacing[4],
    gap: spacing[3],
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  labelContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  label: {
    ...typography.variants.label,
    color: colors.light.text.secondary,
  },
  countContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
  },
  count: {
    ...typography.variants.h3,
    fontWeight: "700",
  },
  maxCount: {
    ...typography.variants.body,
    color: colors.light.text.tertiary,
  },
  editButton: {
    marginLeft: spacing[2],
    padding: spacing[1],
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
  statusMessage: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    paddingTop: spacing[1],
  },
  statusText: {
    ...typography.variants.bodySmall,
    color: colors.semantic.warning.dark,
    flex: 1,
  },
  // Compact styles
  compactContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  progressBarSmall: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFillSmall: {
    height: "100%",
    borderRadius: 2,
  },
  compactText: {
    ...typography.variants.caption,
    fontWeight: "600",
    minWidth: 32,
    textAlign: "right",
  },
});
