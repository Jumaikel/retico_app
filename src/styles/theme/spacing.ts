/**
 * Modern Spacing System
 * Sistema de espaciado basado en 4px con escala exponencial
 */

export const spacing = {
  // Base scale (múltiplos de 4)
  0: 0,
  0.5: 2,
  1: 4,
  1.5: 6,
  2: 8,
  2.5: 10,
  3: 12,
  3.5: 14,
  4: 16,
  5: 20,
  6: 24,
  7: 28,
  8: 32,
  9: 36,
  10: 40,
  11: 44,
  12: 48,
  14: 56,
  16: 64,
  20: 80,
  24: 96,
  28: 112,
  32: 128,
  36: 144,
  40: 160,
  44: 176,
  48: 192,
  
  // Semantic spacing - Para uso consistente
  screen: {
    horizontal: 16,
    vertical: 24,
  },
  
  card: {
    padding: 16,
    gap: 12,
  },
  
  section: {
    gap: 24,
    large: 32,
  },
  
  component: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
  },
  
  // Border radius - Más refinado
  radius: {
    none: 0,
    xs: 6,
    sm: 10,
    md: 14,
    lg: 18,
    xl: 24,
    '2xl': 28,
    '3xl': 32,
    full: 9999,
  },
  
  // Icon sizes
  icon: {
    xs: 16,
    sm: 20,
    md: 24,
    lg: 28,
    xl: 32,
    '2xl': 40,
  },
  
  // Touch targets
  touch: {
    minimum: 44,
    comfortable: 48,
    large: 56,
  },
} as const;

export type Spacing = typeof spacing;
