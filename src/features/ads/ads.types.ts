/**
 * Tipos para el sistema de anuncios
 */

export interface AdsConfig {
  /** Número de acciones antes de mostrar interstitial (default: 3) */
  actionsThreshold: number;
  /** Cooldown en ms entre interstitials (default: 180000 = 3 min) */
  cooldownMs: number;
  /** Rutas blacklist donde nunca mostrar interstitials */
  blacklistRoutes?: string[];
}

export interface AdsState {
  /** Si el usuario actual puede ver anuncios según plan y rol */
  canShowAds: boolean;
  /** Rol del usuario actual */
  role: string | null;
  /** Configuración de anuncios */
  config: AdsConfig;
  /** Si el provider está inicializando */
  isLoading: boolean;
}

export interface AdsContextValue extends AdsState {
  /** Registrar una acción del usuario (ej: 'reservation_confirmed') */
  registerAction: (actionName: string) => void;
  /** Intentar mostrar interstitial si se cumplen condiciones */
  tryShowInterstitial: (reason?: string) => Promise<boolean>;
  /** Refrescar estado desde DB */
  refresh: () => Promise<void>;
}

export interface UserAdsPermissions {
  userId: string;
  role: string;
  canShowAds: boolean;
}
