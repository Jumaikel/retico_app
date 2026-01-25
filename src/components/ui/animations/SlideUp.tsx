/**
 * SlideUp Animation Component
 * Componente reutilizable para animaciones de slide-up (ideal para modales)
 *
 * Uso:
 * <SlideUp visible={isVisible}>
 *   <Modal />
 * </SlideUp>
 */

import React, { useEffect, useRef } from "react";
import { Animated, ViewStyle, StyleProp } from "react-native";

interface SlideUpProps {
  children: React.ReactNode;
  /** Si la animación debe mostrarse (controla entrada/salida) */
  visible?: boolean;
  /** Duración de la animación en ms (default: 300) */
  duration?: number;
  /** Distancia a deslizar en px (default: 100) */
  distance?: number;
  /** Si debe incluir fade (default: true) */
  withFade?: boolean;
  /** Estilos adicionales */
  style?: StyleProp<ViewStyle>;
  /** Callback cuando la animación de salida termina */
  onExitComplete?: () => void;
}

export function SlideUp({
  children,
  visible = true,
  duration = 300,
  distance = 100,
  withFade = true,
  style,
  onExitComplete,
}: SlideUpProps) {
  const translateY = useRef(new Animated.Value(visible ? 0 : distance)).current;
  const opacity = useRef(new Animated.Value(visible ? 1 : 0)).current;

  useEffect(() => {
    if (visible) {
      // Animación de entrada
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 0,
          duration,
          useNativeDriver: true,
        }),
        ...(withFade
          ? [
              Animated.timing(opacity, {
                toValue: 1,
                duration,
                useNativeDriver: true,
              }),
            ]
          : []),
      ]).start();
    } else {
      // Animación de salida
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: distance,
          duration,
          useNativeDriver: true,
        }),
        ...(withFade
          ? [
              Animated.timing(opacity, {
                toValue: 0,
                duration,
                useNativeDriver: true,
              }),
            ]
          : []),
      ]).start(() => {
        onExitComplete?.();
      });
    }
  }, [
    visible,
    translateY,
    opacity,
    duration,
    distance,
    withFade,
    onExitComplete,
  ]);

  const animatedStyle: Animated.WithAnimatedObject<ViewStyle> = {
    transform: [{ translateY }],
    ...(withFade && { opacity }),
  };

  return (
    <Animated.View style={[animatedStyle, style]}>{children}</Animated.View>
  );
}
