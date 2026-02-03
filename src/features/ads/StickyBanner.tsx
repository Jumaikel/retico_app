/**
 * StickyBanner - Banner fijo en la parte inferior
 * Solo se renderiza si canShowAds = true
 */

import React from "react";
import { View, StyleSheet, Text } from "react-native";
import { useAds } from "./useAds";

export const BANNER_HEIGHT = 50;
export const TAB_BAR_HEIGHT = 64; // Altura de los tabs en player-tabs

// Importar dinámicamente para evitar crashes
let BannerAd: any = null;
let BannerAdSize: any = null;
let bannerAdUnitId: string = "";

try {
  const googleAds = require("react-native-google-mobile-ads");
  BannerAd = googleAds.BannerAd;
  BannerAdSize = googleAds.BannerAdSize;
  const adIds = require("./adIds");
  bannerAdUnitId = adIds.bannerAdUnitId;
} catch (error) {
  console.warn("[StickyBanner] Google Mobile Ads not available:", error);
}

export function StickyBanner() {
  const { canShowAds } = useAds();

  if (!canShowAds || !BannerAd || !BannerAdSize) {
    return null;
  }

  return (
    <View style={styles.container}>
      <BannerAd
        unitId={bannerAdUnitId}
        size={BannerAdSize.BANNER}
        requestOptions={{
          requestNonPersonalizedAdsOnly: false,
        }}
        onAdFailedToLoad={(error: any) => {
          console.warn("[StickyBanner] Failed to load:", error);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: TAB_BAR_HEIGHT, // Justo encima de los tabs
    left: 0,
    right: 0,
    height: BANNER_HEIGHT,
    backgroundColor: "***REMOVED***f3f4f6",
    alignItems: "center",
    justifyContent: "center",
  },
});
