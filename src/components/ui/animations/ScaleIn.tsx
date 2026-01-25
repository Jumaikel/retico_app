/**
 * ScaleIn Animation Component
 * Componente reutilizable para animaciones de scale (ideal para botones, badges)
 *
 * Uso:
 * <ScaleIn>
 *   <Badge />
 * </ScaleIn>
 */

import React, { useEffect, useRef } from "react";
import { Animated, ViewStyle, StyleProp } from "react-native";

interface ScaleInProps {
  children: React.ReactNode;
  /** Duración de la animación en ms (default: 200) */
  duration?: number;
  /** Delay antes de iniciar la animación en ms (default: 0) */
  delay?: number;
  /** Escala inicial (default: 0.8) */
  initialScale?: number;
  /** Escala final (default: 1) */
  finalScale?: number;
  /** Si debe incluir fade (default: true) */
  withFade?: boolean;
  /** Estilos adicionales */
  style?: StyleProp<ViewStyle>;
}

export function ScaleIn({
  children,
  duration = 200,
  delay = 0,
  initialScale = 0.8,
  finalScale = 1,
  withFade = true,
  style,
}: ScaleInProps) {
  const scale = useRef(new Animated.Value(initialScale)).current;
  const opacity = useRef(new Animated.Value(withFade ? 0 : 1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(scale, {
        toValue: finalScale,
        duration,
        delay,
        useNativeDriver: true,
      }),
      ...(withFade
        ? [
            Animated.timing(opacity, {
              toValue: 1,
              duration,
              delay,
              useNativeDriver: true,
            }),
          ]
        : []),
    ]).start();
  }, [scale, opacity, finalScale, duration, delay, withFade]);

  return (
    <Animated.View
      style={[
        {
          transform: [{ scale }],
          opacity,
        },
        style,
      ]}
    >
      {children}
    </Animated.View>
  );
}
