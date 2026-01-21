/**
 * Modern Gradient System
 * Gradientes elegantes y suaves para elementos visuales
 */

import { colors } from "./colors";

export const gradients = {
  // Brand gradients
  primary: {
    colors: [colors.brand.primary, colors.brand.primaryDark] as const,
    angle: 135,
    locations: [0, 1] as const,
  },

  secondary: {
    colors: [colors.brand.accent, colors.brand.primaryLight] as const,
    angle: 135,
    locations: [0, 1] as const,
  },

  accent: {
    colors: [colors.brand.primaryLight, colors.brand.primary] as const,
    angle: 135,
    locations: [0, 1] as const,
  },

  // Hero/Onboarding - Multi-color
  hero: {
    colors: [
      colors.brand.accent,
      colors.brand.primary,
      colors.brand.primaryDark,
    ] as const,
    angle: 135,
    locations: [0, 0.5, 1] as const,
  },

  // Subtle gradients para fondos
  subtleLight: {
    colors: ["***REMOVED***f8fafc", "***REMOVED***f1f5f9"] as const,
    angle: 180,
    locations: [0, 1] as const,
  },

  subtleDark: {
    colors: ["***REMOVED***1e293b", "***REMOVED***334155"] as const,
    angle: 180,
    locations: [0, 1] as const,
  },

  // Overlay gradients
  overlayTop: {
    colors: ["rgba(0, 0, 0, 0.6)", "transparent"] as const,
    angle: 180,
    locations: [0, 1] as const,
  },

  overlayBottom: {
    colors: ["transparent", "rgba(0, 0, 0, 0.6)"] as const,
    angle: 180,
    locations: [0, 1] as const,
  },

  // Semantic gradients
  success: {
    colors: [
      colors.semantic.success.light,
      colors.semantic.success.main,
    ] as const,
    angle: 135,
    locations: [0, 1] as const,
  },

  error: {
    colors: [colors.semantic.error.light, colors.semantic.error.main] as const,
    angle: 135,
    locations: [0, 1] as const,
  },

  warning: {
    colors: [
      colors.semantic.warning.light,
      colors.semantic.warning.main,
    ] as const,
    angle: 135,
    locations: [0, 1] as const,
  },

  info: {
    colors: [colors.semantic.info.light, colors.semantic.info.main] as const,
    angle: 135,
    locations: [0, 1] as const,
  },

  // Shimmer effect
  shimmer: {
    colors: [
      "rgba(255, 255, 255, 0)",
      "rgba(255, 255, 255, 0.8)",
      "rgba(255, 255, 255, 0)",
    ] as const,
    angle: 90,
    locations: [0, 0.5, 1] as const,
  },
} as const;

export type Gradients = typeof gradients;
