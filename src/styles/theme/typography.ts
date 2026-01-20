/**
 * Modern Typography System
 * Tipografía optimizada para legibilidad y jerarquía visual
 */

export const typography = {
  // Font families - Usa fuentes del sistema para mejor rendimiento
  fontFamily: {
    regular: 'System',
    medium: 'System',
    semibold: 'System',
    bold: 'System',
    // Para cuando uses fuentes personalizadas:
    // regular: 'Inter-Regular',
    // medium: 'Inter-Medium',
    // semibold: 'Inter-SemiBold',
    // bold: 'Inter-Bold',
  },
  
  // Font sizes - Escala tipográfica armoniosa
  fontSize: {
    xs: 11,
    sm: 13,
    base: 15,
    md: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 28,
    '4xl': 32,
    '5xl': 36,
    '6xl': 42,
    '7xl': 48,
  },
  
  // Line heights - Optimizado para lectura
  lineHeight: {
    none: 1,
    tight: 1.25,
    snug: 1.375,
    normal: 1.5,
    relaxed: 1.625,
    loose: 1.75,
    extraLoose: 2,
  },
  
  // Font weights - Sistema completo
  fontWeight: {
    light: '300' as const,
    normal: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    extrabold: '800' as const,
  },
  
  // Letter spacing - Para refinamiento tipográfico
  letterSpacing: {
    tighter: -0.5,
    tight: -0.25,
    normal: 0,
    wide: 0.25,
    wider: 0.5,
    widest: 1,
  },
  
  // Text variants - Componentes predefinidos
  variants: {
    // Headers
    h1: {
      fontSize: 32,
      lineHeight: 40,
      fontWeight: '700' as const,
      letterSpacing: -0.5,
    },
    h2: {
      fontSize: 28,
      lineHeight: 36,
      fontWeight: '700' as const,
      letterSpacing: -0.25,
    },
    h3: {
      fontSize: 24,
      lineHeight: 32,
      fontWeight: '600' as const,
      letterSpacing: 0,
    },
    h4: {
      fontSize: 20,
      lineHeight: 28,
      fontWeight: '600' as const,
      letterSpacing: 0,
    },
    h5: {
      fontSize: 18,
      lineHeight: 26,
      fontWeight: '600' as const,
      letterSpacing: 0,
    },
    h6: {
      fontSize: 16,
      lineHeight: 24,
      fontWeight: '600' as const,
      letterSpacing: 0,
    },
    
    // Body
    bodyLarge: {
      fontSize: 16,
      lineHeight: 24,
      fontWeight: '400' as const,
    },
    body: {
      fontSize: 15,
      lineHeight: 22,
      fontWeight: '400' as const,
    },
    bodySmall: {
      fontSize: 13,
      lineHeight: 20,
      fontWeight: '400' as const,
    },
    
    // Labels
    label: {
      fontSize: 15,
      lineHeight: 20,
      fontWeight: '500' as const,
    },
    labelSmall: {
      fontSize: 13,
      lineHeight: 18,
      fontWeight: '500' as const,
    },
    
    // Caption
    caption: {
      fontSize: 11,
      lineHeight: 16,
      fontWeight: '400' as const,
    },
    
    // Button
    button: {
      fontSize: 15,
      lineHeight: 20,
      fontWeight: '600' as const,
      letterSpacing: 0.25,
    },
    buttonSmall: {
      fontSize: 13,
      lineHeight: 18,
      fontWeight: '600' as const,
      letterSpacing: 0.25,
    },
  },
} as const;

export type Typography = typeof typography;
