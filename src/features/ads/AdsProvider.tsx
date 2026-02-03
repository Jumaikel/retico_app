/**
 * AdsProvider - Contexto global para gestión de anuncios
 * Maneja estado, permisos, interstitials y contador de acciones
 */

import React, { createContext, useEffect, useRef, useState } from "react";
import { Platform } from "react-native";
import { usePathname } from "expo-router";
import { getUserAdsPermissions } from "./ads.supabase";
import type { AdsContextValue, AdsConfig } from "./ads.types";

// Importar dinámicamente para evitar crashes si no está configurado
let InterstitialAd: any = null;
let AdEventType: any = null;
let interstitialAdUnitId: string = "";

try {
  const googleAds = require("react-native-google-mobile-ads");
  InterstitialAd = googleAds.InterstitialAd;
  AdEventType = googleAds.AdEventType;
  const adIds = require("./adIds");
  interstitialAdUnitId = adIds.interstitialAdUnitId;
} catch (error) {
  console.warn("[AdsProvider] Google Mobile Ads not available:", error);
}

const DEFAULT_CONFIG: AdsConfig = {
  actionsThreshold: 3,
  cooldownMs: 180000, // 3 minutos
  blacklistRoutes: ["/paywall", "/(app)/paywall"],
};

export const AdsContext = createContext<AdsContextValue | null>(null);

interface AdsProviderProps {
  children: React.ReactNode;
  config?: Partial<AdsConfig>;
}

export function AdsProvider({
  children,
  config: customConfig,
}: AdsProviderProps) {
  const [canShowAds, setCanShowAds] = useState(false);
  const [role, setRole] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const config: AdsConfig = { ...DEFAULT_CONFIG, ...customConfig };

  // Refs para tracking de acciones e interstitial
  const actionCountRef = useRef(0);
  const lastShownAtRef = useRef<number>(0);
  const interstitialRef = useRef<InterstitialAd | null>(null);
  const isInterstitialLoadedRef = useRef(false);

  const pathname = usePathname();

  // Cargar permisos al montar y cuando cambie la sesión
  const loadAdsPermissions = async () => {
    setIsLoading(true);
    try {
      const permissions = await getUserAdsPermissions();
      if (permissions) {
        setCanShowAds(permissions.canShowAds);
        setRole(permissions.role);
      } else {
        setCanShowAds(false);
        setRole(null);
      }
    } catch (error) {
      console.error("[AdsProvider] Error loading permissions:", error);
      setCanShowAds(false);
      setRole(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAdsPermissions();
  }, []);

  // Crear y cargar interstitial solo si canShowAds = true y los módulos están disponibles
  useEffect(() => {
    if (!canShowAds || !InterstitialAd || !AdEventType) {
      // Limpiar si existe
      if (interstitialRef.current) {
        interstitialRef.current = null;
        isInterstitialLoadedRef.current = false;
      }
      return;
    }

    try {
      // Crear interstitial
      const interstitial = InterstitialAd.createForAdRequest(
        interstitialAdUnitId,
        {
          requestNonPersonalizedAdsOnly: false,
        },
      );

      interstitialRef.current = interstitial;

      // Listeners
      const unsubscribeLoaded = interstitial.addAdEventListener(
        AdEventType.LOADED,
        () => {
          isInterstitialLoadedRef.current = true;
          console.log("[AdsProvider] Interstitial loaded");
        },
      );

      const unsubscribeClosed = interstitial.addAdEventListener(
        AdEventType.CLOSED,
        () => {
          console.log("[AdsProvider] Interstitial closed");
          isInterstitialLoadedRef.current = false;
          // Volver a cargar
          interstitial.load();
        },
      );

      const unsubscribeError = interstitial.addAdEventListener(
        AdEventType.ERROR,
        (error) => {
          console.warn("[AdsProvider] Interstitial error:", error);
          isInterstitialLoadedRef.current = false;
        },
      );

      // Cargar inicial
      interstitial.load();

      // Cleanup
      return () => {
        unsubscribeLoaded();
        unsubscribeClosed();
        unsubscribeError();
        interstitialRef.current = null;
        isInterstitialLoadedRef.current = false;
      };
    } catch (error) {
      console.error("[AdsProvider] Error initializing interstitial:", error);
      interstitialRef.current = null;
      isInterstitialLoadedRef.current = false;
    }
  }, [canShowAds]);

  const registerAction = (actionName: string) => {
    if (!canShowAds) return;
    actionCountRef.current += 1;
    console.log(
      `[AdsProvider] Action registered: ${actionName} (count: ${actionCountRef.current})`,
    );
  };

  const tryShowInterstitial = async (reason?: string): Promise<boolean> => {
    // 1. Verificar si puede mostrar ads
    if (!canShowAds) {
      console.log("[AdsProvider] Cannot show ads (canShowAds=false)");
      return false;
    }

    // 2. Verificar blacklist de rutas
    const isBlacklisted = config.blacklistRoutes?.some((route) =>
      pathname.includes(route),
    );
    if (isBlacklisted) {
      console.log(`[AdsProvider] Route blacklisted: ${pathname}`);
      return false;
    }

    // 3. Verificar cooldown
    const now = Date.now();
    const timeSinceLastShown = now - lastShownAtRef.current;
    if (timeSinceLastShown < config.cooldownMs) {
      console.log(
        `[AdsProvider] Cooldown active: ${Math.round((config.cooldownMs - timeSinceLastShown) / 1000)}s remaining`,
      );
      return false;
    }

    // 4. Verificar contador de acciones
    if (actionCountRef.current < config.actionsThreshold) {
      console.log(
        `[AdsProvider] Action threshold not met: ${actionCountRef.current}/${config.actionsThreshold}`,
      );
      return false;
    }

    // 5. Verificar si el interstitial está cargado
    if (!interstitialRef.current || !isInterstitialLoadedRef.current) {
      console.log("[AdsProvider] Interstitial not loaded, loading now...");
      // Intentar cargar pero no bloquear (mejor UX)
      interstitialRef.current?.load();
      return false;
    }

    // 6. Mostrar interstitial
    try {
      console.log(
        `[AdsProvider] Showing interstitial (reason: ${reason || "none"})`,
      );
      await interstitialRef.current.show();
      // Reset contador y actualizar timestamp
      actionCountRef.current = 0;
      lastShownAtRef.current = now;
      return true;
    } catch (error) {
      console.error("[AdsProvider] Error showing interstitial:", error);
      return false;
    }
  };

  const contextValue: AdsContextValue = {
    canShowAds,
    role,
    config,
    isLoading,
    registerAction,
    tryShowInterstitial,
    refresh: loadAdsPermissions,
  };

  return (
    <AdsContext.Provider value={contextValue}>{children}</AdsContext.Provider>
  );
}
