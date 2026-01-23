/**
 * Modern & Minimalist Color System
 * Inspirado en diseño contemporáneo con paleta azul océano refinada
 */

export const colors = {
  // Brand Colors - Paleta principal moderna y elegante
  brand: {
    primary: "***REMOVED***59a5d8", // Azure suave
    primaryDark: "***REMOVED***386fa4", // Azure profundo
    primaryLight: "***REMOVED***84d2f6", // Azure claro
    accent: "***REMOVED***91e5f6", // Cyan brillante
    dark: "***REMOVED***133c55", // Navy oscuro
  },

  // Light Theme
  light: {
    // Backgrounds - Minimalista con grises sutiles
    background: {
      primary: "***REMOVED***ffffff",
      secondary: "***REMOVED***f8fafc",
      tertiary: "***REMOVED***f1f5f9",
      elevated: "***REMOVED***ffffff",
    },

    // Surfaces
    surface: {
      primary: "***REMOVED***ffffff",
      secondary: "***REMOVED***f8fafc",
      overlay: "rgba(0, 0, 0, 0.5)",
    },

    // Borders - Muy sutiles
    border: {
      light: "***REMOVED***f1f5f9",
      medium: "***REMOVED***e2e8f0",
      strong: "***REMOVED***cbd5e1",
    },

    // Text - Alta legibilidad
    text: {
      primary: "***REMOVED***0f172a",
      secondary: "***REMOVED***475569",
      tertiary: "***REMOVED***94a3b8",
      disabled: "***REMOVED***cbd5e1",
      onPrimary: "***REMOVED***ffffff",
      inverted: "***REMOVED***ffffff",
    },

    // Brand colors within light theme
    brand: {
      primary: "***REMOVED***59a5d8",
      primaryDark: "***REMOVED***386fa4",
      primaryLight: "***REMOVED***84d2f6",
    },

    // Status within light theme
    status: {
      success: "***REMOVED***22c55e",
      error: "***REMOVED***ef4444",
      warning: "***REMOVED***f59e0b",
      info: "***REMOVED***0ea5e9",
    },
  },

  // Dark Theme - Moderno y elegante
  dark: {
    // Backgrounds
    background: {
      primary: "***REMOVED***0f172a",
      secondary: "***REMOVED***1e293b",
      tertiary: "***REMOVED***334155",
      elevated: "***REMOVED***1e293b",
    },

    // Surfaces
    surface: {
      primary: "***REMOVED***1e293b",
      secondary: "***REMOVED***334155",
      overlay: "rgba(0, 0, 0, 0.7)",
    },

    // Borders
    border: {
      light: "***REMOVED***334155",
      medium: "***REMOVED***475569",
      strong: "***REMOVED***64748b",
    },

    // Text
    text: {
      primary: "***REMOVED***f8fafc",
      secondary: "***REMOVED***cbd5e1",
      tertiary: "***REMOVED***94a3b8",
      disabled: "***REMOVED***64748b",
      onPrimary: "***REMOVED***0f172a",
    },
  },

  // Semantic Colors - Consistentes en ambos temas
  semantic: {
    success: {
      light: "***REMOVED***86efac",
      main: "***REMOVED***22c55e",
      dark: "***REMOVED***16a34a",
      bg: "***REMOVED***f0fdf4",
      bgDark: "***REMOVED***14532d",
    },
    error: {
      light: "***REMOVED***fca5a5",
      main: "***REMOVED***ef4444",
      dark: "***REMOVED***dc2626",
      bg: "***REMOVED***fef2f2",
      bgDark: "***REMOVED***7f1d1d",
    },
    warning: {
      light: "***REMOVED***fcd34d",
      main: "***REMOVED***f59e0b",
      dark: "***REMOVED***d97706",
      bg: "***REMOVED***fffbeb",
      bgDark: "***REMOVED***78350f",
    },
    info: {
      light: "***REMOVED***7dd3fc",
      main: "***REMOVED***0ea5e9",
      dark: "***REMOVED***0284c7",
      bg: "***REMOVED***f0f9ff",
      bgDark: "***REMOVED***0c4a6e",
    },
  },

  // Sport Colors - Vibrantes y reconocibles
  sport: {
    futbol: "***REMOVED***22c55e",
    basketball: "***REMOVED***f97316",
    tennis: "***REMOVED***3b82f6",
    volleyball: "***REMOVED***a855f7",
    padel: "***REMOVED***06b6d4",
    natacion: "***REMOVED***0ea5e9",
    gimnasio: "***REMOVED***ef4444",
    default: "***REMOVED***64748b",
  },

  // Status Colors
  status: {
    active: "***REMOVED***22c55e",
    inactive: "***REMOVED***94a3b8",
    pending: "***REMOVED***f59e0b",
    suspended: "***REMOVED***ef4444",
  },

  // Gradients - Modernos y suaves
  gradients: {
    primary: ["***REMOVED***59a5d8", "***REMOVED***386fa4"],
    secondary: ["***REMOVED***91e5f6", "***REMOVED***84d2f6"],
    accent: ["***REMOVED***84d2f6", "***REMOVED***59a5d8"],
    hero: ["***REMOVED***91e5f6", "***REMOVED***59a5d8", "***REMOVED***386fa4"],
    subtle: ["***REMOVED***f8fafc", "***REMOVED***f1f5f9"],
    subtleDark: ["***REMOVED***1e293b", "***REMOVED***334155"],
  },

  // Opacity values
  opacity: {
    0: 0,
    5: 0.05,
    10: 0.1,
    20: 0.2,
    30: 0.3,
    40: 0.4,
    50: 0.5,
    60: 0.6,
    70: 0.7,
    80: 0.8,
    90: 0.9,
    100: 1,
  },
} as const;

export type Colors = typeof colors;
