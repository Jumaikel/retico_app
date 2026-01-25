/**
 * RefreshHeader Component
 * Componente reutilizable para mostrar estado de refresh con mensaje
 *
 * Uso:
 * <RefreshHeader
 *   isRefreshing={isRefetching}
 *   message="Actualizando retos..."
 * />
 */

import React, { useEffect, useRef } from "react";
import { Text, StyleSheet, Animated, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing, typography } from "@/styles/theme";

interface RefreshHeaderProps {
  /** Si está refrescando */
  isRefreshing: boolean;
  /** Mensaje a mostrar mientras refresca */
  message?: string;
  /** Mensaje de éxito al terminar */
  successMessage?: string;
  /** Duración del mensaje de éxito en ms (default: 1500) */
  successDuration?: number;
}

export function RefreshHeader({
  isRefreshing,
  message = "Actualizando...",
  successMessage = "¡Actualizado!",
  successDuration = 1500,
}: RefreshHeaderProps) {
  const translateY = useRef(new Animated.Value(-60)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const [showSuccess, setShowSuccess] = React.useState(false);
  const prevRefreshing = useRef(isRefreshing);

  useEffect(() => {
    if (isRefreshing) {
      // Mostrar header
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
      setShowSuccess(false);
    } else if (prevRefreshing.current && !isRefreshing) {
      // Mostrar éxito brevemente
      setShowSuccess(true);
      setTimeout(() => {
        // Ocultar header
        Animated.parallel([
          Animated.timing(translateY, {
            toValue: -60,
            duration: 200,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
          }),
        ]).start(() => {
          setShowSuccess(false);
        });
      }, successDuration);
    }
    prevRefreshing.current = isRefreshing;
  }, [isRefreshing, translateY, opacity, successDuration]);

  if (!isRefreshing && !showSuccess) {
    return null;
  }

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{ translateY }],
          opacity,
        },
      ]}
    >
      {showSuccess ? (
        <>
          <Ionicons
            name="checkmark-circle"
            size={18}
            color={colors.semantic.success.main}
          />
          <Text style={[styles.text, styles.successText]}>
            {successMessage}
          </Text>
        </>
      ) : (
        <>
          <ActivityIndicator size="small" color={colors.brand.primary} />
          <Text style={styles.text}>{message}</Text>
        </>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.light.surface.primary,
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[2],
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
    zIndex: 100,
  },
  text: {
    ...typography.variants.bodySmall,
    color: colors.light.text.secondary,
  },
  successText: {
    color: colors.semantic.success.main,
    fontWeight: "500",
  },
});
