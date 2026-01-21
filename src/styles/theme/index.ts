/**
 * ReTico Theme System
 * Sistema de diseño moderno y minimalista
 */

import { colors } from "./colors";
import { spacing } from "./spacing";
import { typography } from "./typography";
import { shadows } from "./shadows";
import { gradients } from "./gradients";

export const theme = {
  colors,
  spacing,
  typography,
  shadows,
  gradients,
} as const;

export type Theme = typeof theme;

// Re-export individual modules
export { colors } from "./colors";
export { spacing } from "./spacing";
export { typography } from "./typography";
export { shadows } from "./shadows";
export { gradients } from "./gradients";

// Export types
export type { Colors } from "./colors";
export type { Spacing } from "./spacing";
export type { Typography } from "./typography";
export type { Shadows } from "./shadows";
export type { Gradients } from "./gradients";
