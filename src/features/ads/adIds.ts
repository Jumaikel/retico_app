/**
 * AdMob Unit IDs para Banner e Interstitial - CONFIGURACIÓN DE PRODUCCIÓN
 *
 * ✅ IDs OFICIALES DE PRODUCCIÓN (Android):
 * - Banner: ca-app-pub-XXXXXXXXXX/XXXXXXXXXX_BANNER
 * - Interstitial: ca-app-pub-XXXXXXXXXX/XXXXXXXXXX_INTERSTITIAL
 *
 * En DEV usa test IDs, en PRODUCCIÓN usa IDs reales desde env o Constants
 */

import { Platform } from "react-native";
import { TestIds } from "react-native-google-mobile-ads";

// Banner Ad Unit ID
export const bannerAdUnitId = __DEV__
  ? TestIds.BANNER
  : (Platform.OS === "android"
      ? (process.env.EXPO_PUBLIC_ADMOB_BANNER_ID || "ca-app-pub-XXXXXXXXXX/XXXXXXXXXX_BANNER")
      : TestIds.BANNER);

// Interstitial Ad Unit ID
export const interstitialAdUnitId = __DEV__
  ? TestIds.INTERSTITIAL
  : (Platform.OS === "android"
      ? (process.env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID || "ca-app-pub-XXXXXXXXXX/XXXXXXXXXX_INTERSTITIAL")
      : TestIds.INTERSTITIAL);

