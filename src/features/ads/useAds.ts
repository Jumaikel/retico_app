/**
 * Hook para consumir el contexto de anuncios
 * Si no se usa dentro de AdsProvider, retorna valores por defecto seguros
 */

import { useContext } from "react";
import { AdsContext } from "./AdsProvider";
import type { AdsContextValue } from "./ads.types";

const DEFAULT_ADS_VALUE: AdsContextValue = {
  canShowAds: false,
  role: null,
  isLoading: false,
  config: {
    actionsThreshold: 3,
    cooldownMs: 180000,
    blacklistRoutes: ["/paywall"],
  },
  registerAction: () => {},
  tryShowInterstitial: async () => false,
  refresh: async () => {},
};

export function useAds(): AdsContextValue {
  const context = useContext(AdsContext);
  if (!context) {
    return DEFAULT_ADS_VALUE;
  }
  return context;
}
