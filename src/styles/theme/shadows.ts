/**
 * Modern Shadow System
 * Sombras sutiles y elegantes para elevación de componentes
 */

import { Platform } from 'react-native';

export const shadows = {
  // No shadow
  none: Platform.select({
    ios: {
      shadowColor: 'transparent',
      shadowOpacity: 0,
      shadowRadius: 0,
      shadowOffset: { width: 0, height: 0 },
    },
    android: {
      elevation: 0,
    },
    default: {},
  }),

  // Extra small - Hover states
  xs: Platform.select({
    ios: {
      shadowColor: '***REMOVED***000',
      shadowOpacity: 0.04,
      shadowRadius: 2,
      shadowOffset: { width: 0, height: 1 },
    },
    android: {
      elevation: 1,
    },
    default: {},
  }),

  // Small - Buttons, chips
  sm: Platform.select({
    ios: {
      shadowColor: '***REMOVED***000',
      shadowOpacity: 0.08,
      shadowRadius: 4,
      shadowOffset: { width: 0, height: 2 },
    },
    android: {
      elevation: 2,
    },
    default: {},
  }),

  // Medium - Cards
  md: Platform.select({
    ios: {
      shadowColor: '***REMOVED***000',
      shadowOpacity: 0.12,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 4 },
    },
    android: {
      elevation: 4,
    },
    default: {},
  }),

  // Large - Modals, dialogs
  lg: Platform.select({
    ios: {
      shadowColor: '***REMOVED***000',
      shadowOpacity: 0.16,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 6 },
    },
    android: {
      elevation: 8,
    },
    default: {},
  }),

  // Extra large - Drawers, bottom sheets
  xl: Platform.select({
    ios: {
      shadowColor: '***REMOVED***000',
      shadowOpacity: 0.20,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 8 },
    },
    android: {
      elevation: 12,
    },
    default: {},
  }),

  // 2XL - Floating elements
  '2xl': Platform.select({
    ios: {
      shadowColor: '***REMOVED***000',
      shadowOpacity: 0.24,
      shadowRadius: 24,
      shadowOffset: { width: 0, height: 12 },
    },
    android: {
      elevation: 16,
    },
    default: {},
  }),

  // Special shadows
  inner: Platform.select({
    ios: {
      shadowColor: '***REMOVED***000',
      shadowOpacity: 0.06,
      shadowRadius: 2,
      shadowOffset: { width: 0, height: 1 },
    },
    android: {
      elevation: 0,
    },
    default: {},
  }),
} as const;

export type Shadows = typeof shadows;
