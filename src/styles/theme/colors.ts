/**
 * Modern & Minimalist Color System
 * Inspirado en diseño contemporáneo con paleta azul océano refinada
 */

export const colors = {
  // Brand Colors - Paleta principal moderna y elegante
  brand: {
    primary: "#59a5d8", // Azure suave
    primaryDark: "#386fa4", // Azure profundo
    primaryLight: "#84d2f6", // Azure claro
    accent: "#91e5f6", // Cyan brillante
    dark: "#133c55", // Navy oscuro
  },

  // Light Theme
  light: {
    // Backgrounds - Minimalista con grises sutiles
    background: {
      primary: "#ffffff",
      secondary: "#f8fafc",
      tertiary: "#f1f5f9",
      elevated: "#ffffff",
    },

    // Surfaces
    surface: {
      primary: "#ffffff",
      secondary: "#f8fafc",
      overlay: "rgba(0, 0, 0, 0.5)",
    },

    // Borders - Muy sutiles
    border: {
      light: "#f1f5f9",
      medium: "#e2e8f0",
      strong: "#cbd5e1",
    },

    // Text - Alta legibilidad
    text: {
      primary: "#0f172a",
      secondary: "#475569",
      tertiary: "#94a3b8",
      disabled: "#cbd5e1",
      onPrimary: "#ffffff",
      inverted: "#ffffff",
    },

    // Brand colors within light theme
    brand: {
      primary: "#59a5d8",
      primaryDark: "#386fa4",
      primaryLight: "#84d2f6",
    },

    // Status within light theme
    status: {
      success: "#22c55e",
      error: "#ef4444",
      warning: "#f59e0b",
      info: "#0ea5e9",
    },
  },

  // Dark Theme - Moderno y elegante
  dark: {
    // Backgrounds
    background: {
      primary: "#0f172a",
      secondary: "#1e293b",
      tertiary: "#334155",
      elevated: "#1e293b",
    },

    // Surfaces
    surface: {
      primary: "#1e293b",
      secondary: "#334155",
      overlay: "rgba(0, 0, 0, 0.7)",
    },

    // Borders
    border: {
      light: "#334155",
      medium: "#475569",
      strong: "#64748b",
    },

    // Text
    text: {
      primary: "#f8fafc",
      secondary: "#cbd5e1",
      tertiary: "#94a3b8",
      disabled: "#64748b",
      onPrimary: "#0f172a",
    },
  },

  // Semantic Colors - Consistentes en ambos temas
  semantic: {
    success: {
      light: "#86efac",
      main: "#22c55e",
      dark: "#16a34a",
      bg: "#f0fdf4",
      bgDark: "#14532d",
    },
    error: {
      light: "#fca5a5",
      main: "#ef4444",
      dark: "#dc2626",
      bg: "#fef2f2",
      bgDark: "#7f1d1d",
    },
    warning: {
      light: "#fcd34d",
      main: "#f59e0b",
      dark: "#d97706",
      bg: "#fffbeb",
      bgDark: "#78350f",
    },
    info: {
      light: "#7dd3fc",
      main: "#0ea5e9",
      dark: "#0284c7",
      bg: "#f0f9ff",
      bgDark: "#0c4a6e",
    },
  },

  // Sport Colors - Vibrantes y reconocibles
  sport: {
    futbol: "#22c55e",
    basketball: "#f97316",
    tennis: "#3b82f6",
    volleyball: "#a855f7",
    padel: "#06b6d4",
    natacion: "#0ea5e9",
    gimnasio: "#ef4444",
    default: "#64748b",
  },

  // Status Colors
  status: {
    active: "#22c55e",
    inactive: "#94a3b8",
    pending: "#f59e0b",
    suspended: "#ef4444",
  },

  // Gradients - Modernos y suaves
  gradients: {
    primary: ["#59a5d8", "#386fa4"],
    secondary: ["#91e5f6", "#84d2f6"],
    accent: ["#84d2f6", "#59a5d8"],
    hero: ["#91e5f6", "#59a5d8", "#386fa4"],
    subtle: ["#f8fafc", "#f1f5f9"],
    subtleDark: ["#1e293b", "#334155"],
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
