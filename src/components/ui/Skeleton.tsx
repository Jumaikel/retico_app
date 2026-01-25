/**
 * Skeleton Base Component
 * Componente base para crear skeleton loaders con animación shimmer
 *
 * Uso:
 * <Skeleton width={200} height={20} borderRadius={4} />
 */

import React, { useEffect, useRef } from "react";
import {
  View,
  Animated,
  StyleSheet,
  ViewStyle,
  StyleProp,
  DimensionValue,
} from "react-native";
import { colors, spacing } from "@/styles/theme";

interface SkeletonProps {
  /** Ancho del skeleton (número o string como "100%") */
  width?: DimensionValue;
  /** Alto del skeleton (número o string) */
  height?: DimensionValue;
  /** Border radius del skeleton */
  borderRadius?: number;
  /** Si es circular (ignora width/height y usa size) */
  circle?: boolean;
  /** Tamaño para círculos */
  size?: number;
  /** Estilos adicionales */
  style?: StyleProp<ViewStyle>;
  /** Si debe mostrar la animación shimmer (default: true) */
  animated?: boolean;
}

export function Skeleton({
  width = "100%",
  height = 16,
  borderRadius = spacing[2],
  circle = false,
  size = 40,
  style,
  animated = true,
}: SkeletonProps) {
  const shimmerValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (animated) {
      const shimmerAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(shimmerValue, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(shimmerValue, {
            toValue: 0,
            duration: 1000,
            useNativeDriver: true,
          }),
        ]),
      );
      shimmerAnimation.start();
      return () => shimmerAnimation.stop();
    }
  }, [animated, shimmerValue]);

  const opacity = shimmerValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  const dimensions: ViewStyle = circle
    ? { width: size, height: size, borderRadius: size / 2 }
    : { width, height, borderRadius };

  return (
    <Animated.View
      style={[styles.skeleton, dimensions, animated && { opacity }, style]}
    />
  );
}

/**
 * SkeletonText - Componente para simular líneas de texto
 */
interface SkeletonTextProps {
  /** Número de líneas a mostrar */
  lines?: number;
  /** Ancho de la última línea (porcentaje) */
  lastLineWidth?: DimensionValue;
  /** Altura de cada línea */
  lineHeight?: number;
  /** Espacio entre líneas */
  spacing?: number;
  /** Estilos adicionales del contenedor */
  style?: StyleProp<ViewStyle>;
}

export function SkeletonText({
  lines = 3,
  lastLineWidth = "60%",
  lineHeight = 14,
  spacing: lineSpacing = 8,
  style,
}: SkeletonTextProps) {
  return (
    <View style={style}>
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton
          key={index}
          width={index === lines - 1 ? lastLineWidth : "100%"}
          height={lineHeight}
          style={index < lines - 1 ? { marginBottom: lineSpacing } : undefined}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: colors.light.background.tertiary,
  },
});
