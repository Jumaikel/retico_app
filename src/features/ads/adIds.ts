/**
 * AdMob Unit IDs para Banner e Interstitial
 * En DEV siempre usar test IDs, en producción tomar desde env
 */

import { Platform } from "react-native";
import { TestIds } from "react-native-google-mobile-ads";

export const bannerAdUnitId = __DEV__
  ? TestIds.BANNER
  : Platform.select({
      ios: process.env.EXPO_PUBLIC_ADMOB_BANNER_ID_IOS || TestIds.BANNER,
      android: process.env.EXPO_PUBLIC_ADMOB_BANNER_ID || TestIds.BANNER,
    }) || TestIds.BANNER;

export const interstitialAdUnitId = __DEV__
  ? TestIds.INTERSTITIAL
  : Platform.select({
      ios:
        process.env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID_IOS ||
        TestIds.INTERSTITIAL,
      android:
        process.env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID || TestIds.INTERSTITIAL,
    }) || TestIds.INTERSTITIAL;
