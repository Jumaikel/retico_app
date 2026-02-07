/**
 * AnimatedBackground
 * Fondo animado con orbes flotantes para la pantalla de login.
 * Usa React Native Animated API (no dependencias externas).
 */

import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, Dimensions, View } from "react-native";
import { colors } from "@/styles/theme";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

interface Orb {
  x: Animated.Value;
  y: Animated.Value;
  scale: Animated.Value;
  opacity: Animated.Value;
  displayOpacity: Animated.AnimatedMultiplication<number>;
  size: number;
  color: string;
  driftX: number;
  driftY: number;
  duration: number;
}

const ORB_CONFIGS = [
  {
    size: 180,
    color: colors.brand.primary,
    startX: -40,
    startY: SCREEN_HEIGHT * 0.08,
    driftX: 30,
    driftY: -25,
    duration: 7000,
  },
  {
    size: 140,
    color: colors.brand.primaryLight,
    startX: SCREEN_WIDTH * 0.65,
    startY: -30,
    driftX: -20,
    driftY: 35,
    duration: 8500,
  },
  {
    size: 100,
    color: colors.brand.accent,
    startX: SCREEN_WIDTH * 0.3,
    startY: SCREEN_HEIGHT * 0.7,
    driftX: 25,
    driftY: -20,
    duration: 9000,
  },
  {
    size: 120,
    color: colors.brand.primaryDark,
    startX: SCREEN_WIDTH * 0.75,
    startY: SCREEN_HEIGHT * 0.55,
    driftX: -15,
    driftY: 30,
    duration: 7500,
  },
  {
    size: 80,
    color: colors.brand.accent,
    startX: SCREEN_WIDTH * 0.15,
    startY: SCREEN_HEIGHT * 0.4,
    driftX: 18,
    driftY: 15,
    duration: 10000,
  },
];

const BASE_OPACITY = new Animated.Value(0.12);

function useOrbs(): Orb[] {
  return useRef(
    ORB_CONFIGS.map((cfg) => {
      const opacity = new Animated.Value(0);
      return {
        x: new Animated.Value(cfg.startX),
        y: new Animated.Value(cfg.startY),
        scale: new Animated.Value(1),
        opacity,
        displayOpacity: Animated.multiply(opacity, BASE_OPACITY),
        size: cfg.size,
        color: cfg.color,
        driftX: cfg.driftX,
        driftY: cfg.driftY,
        duration: cfg.duration,
      };
    }),
  ).current;
}

function animateOrb(orb: Orb) {
  // Fade in
  Animated.timing(orb.opacity, {
    toValue: 1,
    duration: 1500,
    useNativeDriver: true,
  }).start();

  // Looping drift + scale
  const driftLoop = Animated.loop(
    Animated.sequence([
      Animated.parallel([
        Animated.timing(orb.x, {
          toValue: orb.driftX,
          duration: orb.duration,
          useNativeDriver: true,
        }),
        Animated.timing(orb.y, {
          toValue: orb.driftY,
          duration: orb.duration,
          useNativeDriver: true,
        }),
        Animated.timing(orb.scale, {
          toValue: 1.15,
          duration: orb.duration,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(orb.x, {
          toValue: 0,
          duration: orb.duration,
          useNativeDriver: true,
        }),
        Animated.timing(orb.y, {
          toValue: 0,
          duration: orb.duration,
          useNativeDriver: true,
        }),
        Animated.timing(orb.scale, {
          toValue: 1,
          duration: orb.duration,
          useNativeDriver: true,
        }),
      ]),
    ]),
  );

  driftLoop.start();
}

export function AnimatedBackground() {
  const orbs = useOrbs();

  useEffect(() => {
    orbs.forEach((orb, i) => {
      // Stagger start for organic feel
      setTimeout(() => animateOrb(orb), i * 400);
    });
  }, [orbs]);

  return (
    <View style={styles.container} pointerEvents="none">
      {orbs.map((orb, i) => (
        <Animated.View
          key={i}
          style={[
            styles.orb,
            {
              width: orb.size,
              height: orb.size,
              borderRadius: orb.size / 2,
              backgroundColor: orb.color,
              transform: [
                { translateX: orb.x },
                { translateY: orb.y },
                { scale: orb.scale },
              ],
              opacity: orb.displayOpacity,
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    overflow: "hidden",
  },
  orb: {
    position: "absolute",
  },
});
