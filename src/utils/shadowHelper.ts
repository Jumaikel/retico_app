/**
 * Shadow Helper
 * Utilidad para generar sombras consistentes en iOS y Android
 */

import { Platform, ViewStyle } from 'react-native';
import { shadows as themeShadows } from '@/styles/theme/shadows';

type ShadowSize = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'inner';

/**
 * Genera una sombra para el tamaño especificado
 * Usa el sistema de diseño para consistencia
 */
export const getShadow = (size: ShadowSize = 'md'): ViewStyle => {
  return themeShadows[size] as ViewStyle;
};

/**
 * Generate platform-specific shadow styles (legacy - deprecated)
 * @param elevation - Shadow intensity (0-24)
 * @returns Shadow styles for iOS and Android
 * @deprecated Use getShadow() instead
 */
export const getShadowLegacy = (elevation: number = 4) => {
  if (Platform.OS === 'ios') {
    const height = elevation / 2;
    const radius = elevation;
    
    return {
      shadowColor: '***REMOVED***000',
      shadowOffset: {
        width: 0,
        height,
      },
      shadowOpacity: 0.1 + (elevation / 100),
      shadowRadius: radius,
    };
  }
  
  // Android
  return {
    elevation,
  };
};

/**
 * Genera una sombra personalizada
 * @param elevation - Elevación en Android (0-24)
 * @param shadowProps - Props de sombra para iOS
 */
export const createShadow = (
  elevation: number,
  shadowProps?: {
    color?: string;
    opacity?: number;
    radius?: number;
    offset?: { width: number; height: number };
  }
): ViewStyle => {
  const {
    color = '***REMOVED***000',
    opacity = 0.12,
    radius = elevation * 2,
    offset = { width: 0, height: elevation / 2 },
  } = shadowProps || {};

  return Platform.select({
    ios: {
      shadowColor: color,
      shadowOpacity: opacity,
      shadowRadius: radius,
      shadowOffset: offset,
    },
    android: {
      elevation: Math.min(elevation, 24), // Max elevation en Android
    },
    default: {},
  }) as ViewStyle;
};

/**
 * Sombra de elevación basada en Material Design
 * @param level - Nivel de elevación (1-5)
 */
export const getElevation = (level: 1 | 2 | 3 | 4 | 5): ViewStyle => {
  const elevationMap: Record<number, ShadowSize> = {
    1: 'xs',
    2: 'sm',
    3: 'md',
    4: 'lg',
    5: 'xl',
  };
  
  return getShadow(elevationMap[level]);
};

// Export shadows for backward compatibility
export const shadows = {
  none: getShadow('none'),
  sm: getShadow('sm'),
  md: getShadow('md'),
  lg: getShadow('lg'),
  xl: getShadow('xl'),
  '2xl': getShadow('2xl'),
};
