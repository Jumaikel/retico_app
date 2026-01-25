/**
 * FadeIn Animation Component
 * Componente reutilizable para animaciones de fade-in
 *
 * Uso:
 * <FadeIn delay={100}>
 *   <YourComponent />
 * </FadeIn>
 */

import React, { useEffect, useRef } from "react";
import { Animated, ViewStyle, StyleProp } from "react-native";

interface FadeInProps {
  children: React.ReactNode;
  /** Duración de la animación en ms (default: 300) */
  duration?: number;
  /** Delay antes de iniciar la animación en ms (default: 0) */
  delay?: number;
  /** Valor inicial de opacidad (default: 0) */
  initialOpacity?: number;
  /** Valor final de opacidad (default: 1) */
  finalOpacity?: number;
  /** Estilos adicionales */
  style?: StyleProp<ViewStyle>;
  /** Si debe animar al montar (default: true) */
  animate?: boolean;
}

export function FadeIn({
  children,
  duration = 300,
  delay = 0,
  initialOpacity = 0,
  finalOpacity = 1,
  style,
  animate = true,
}: FadeInProps) {
  const opacity = useRef(
    new Animated.Value(animate ? initialOpacity : finalOpacity),
  ).current;

  useEffect(() => {
    if (animate) {
      Animated.timing(opacity, {
        toValue: finalOpacity,
        duration,
        delay,
        useNativeDriver: true,
      }).start();
    }
  }, [animate, opacity, finalOpacity, duration, delay]);

  return <Animated.View style={[{ opacity }, style]}>{children}</Animated.View>;
}
