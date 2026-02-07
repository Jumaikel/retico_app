import React, { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet } from "react-native";

interface AnimatedLogoProps {
  width?: number;
  height?: number;
}

export function AnimatedLogo({ width = 120, height = 120 }: AnimatedLogoProps) {
  // Referencias para las animaciones
  const fadeAnim = useRef(new Animated.Value(0)).current; // Opacidad inicial 0
  const scaleAnim = useRef(new Animated.Value(0.5)).current; // Escala inicial pequeña
  const translateXAnim = useRef(new Animated.Value(0)).current; // Posición horizontal (empieza en el centro)
  const translateYAnim = useRef(new Animated.Value(0)).current; // Posición vertical (para los saltos)
  const rotateAnim = useRef(new Animated.Value(0)).current; // Rotación durante los saltos

  useEffect(() => {
    // Secuencia de animación completa
    Animated.sequence([
      // Paso 1: Fade-in con scale pequeño en el centro
      Animated.parallel([
        // Fade-in suave
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 400,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        // Scale crece un poco
        Animated.timing(scaleAnim, {
          toValue: 0.7,
          duration: 400,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ]),

      // Paso 2: Pequeña pausa antes de empezar a saltar
      Animated.delay(100),

      // Paso 3: Primer salto (centro → derecha)
      Animated.parallel([
        // Movimiento horizontal hacia la derecha
        Animated.timing(translateXAnim, {
          toValue: 70,
          duration: 400,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        // Crece mientras se mueve
        Animated.timing(scaleAnim, {
          toValue: 0.85,
          duration: 400,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        // Arco del salto (sube y baja)
        Animated.sequence([
          Animated.timing(translateYAnim, {
            toValue: -50, // Sube
            duration: 200,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(translateYAnim, {
            toValue: 0, // Baja
            duration: 200,
            easing: Easing.in(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
        // Rotación hacia la derecha (fluida y continua)
        Animated.timing(rotateAnim, {
          toValue: 50, // Rota hacia la derecha y se mantiene
          duration: 400,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ]),

      // Paso 4: Segundo salto (derecha → izquierda)
      Animated.parallel([
        // Movimiento horizontal hacia la izquierda
        Animated.timing(translateXAnim, {
          toValue: -70,
          duration: 450,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        // Alcanza el tamaño casi completo
        Animated.timing(scaleAnim, {
          toValue: 0.95,
          duration: 450,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        // Arco del salto
        Animated.sequence([
          Animated.timing(translateYAnim, {
            toValue: -55,
            duration: 225,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(translateYAnim, {
            toValue: 0,
            duration: 225,
            easing: Easing.in(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
        // Vuelve a la posición natural (0°)
        Animated.timing(rotateAnim, {
          toValue: 20, // Mantiene 20° hacia la derecha
          duration: 450,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),

      // Paso 5: Salto final de regreso al centro con tamaño completo
      Animated.parallel([
        // Vuelve al centro
        Animated.spring(translateXAnim, {
          toValue: 0,
          friction: 6,
          tension: 40,
          useNativeDriver: true,
        }),
        // Alcanza el tamaño completo
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 5,
          tension: 40,
          useNativeDriver: true,
        }),
        // Vuelve a rotación 0° (posición natural)
        Animated.spring(rotateAnim, {
          toValue: 20,
          friction: 6,
          tension: 40,
          useNativeDriver: true,
        }),
        // Pequeño rebote final
        Animated.sequence([
          Animated.timing(translateYAnim, {
            toValue: -40,
            duration: 180,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.spring(translateYAnim, {
            toValue: 0,
            friction: 5,
            tension: 40,
            useNativeDriver: true,
          }),
        ]),
      ]),
    ]).start();
  }, []);

  // Interpolación para convertir el valor numérico de rotación a grados
  const rotation = rotateAnim.interpolate({
    inputRange: [0, 20, 50],
    outputRange: ["0deg", "20deg", "50deg"],
  });

  return (
    <Animated.Image
      source={require("../../../../assets/icono_logo.png")}
      style={[
        styles.logo,
        {
          width,
          height,
          opacity: fadeAnim,
          transform: [
            { scale: scaleAnim },
            { translateX: translateXAnim }, // Movimiento horizontal
            { translateY: translateYAnim }, // Movimiento vertical (arco del salto)
            { rotate: rotation }, // Rotación durante los saltos
          ],
        },
      ]}
      resizeMode="contain"
    />
  );
}

const styles = StyleSheet.create({
  logo: {
    // Estilos base del logo
  },
});
