/**
 * AdMob Unit IDs para Banner e Interstitial
 *
 * ✅ IDs reales configurados en variables de entorno:
 *   EXPO_PUBLIC_ADMOB_BANNER_ID
 *   EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID
 *
 * En DEV usa test IDs automáticamente.
 * En PRODUCCIÓN requiere las variables de entorno configuradas en EAS Secrets.
 */

import { Platform } from "react-native";
import { TestIds } from "react-native-google-mobile-ads";

// Banner Ad Unit ID
export const bannerAdUnitId = __DEV__
  ? TestIds.BANNER
  : Platform.OS === "android"
    ? process.env.EXPO_PUBLIC_ADMOB_BANNER_ID || ""
    : TestIds.BANNER;

// Interstitial Ad Unit ID
export const interstitialAdUnitId = __DEV__
  ? TestIds.INTERSTITIAL
  : Platform.OS === "android"
    ? process.env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID || ""
    : TestIds.INTERSTITIAL;
