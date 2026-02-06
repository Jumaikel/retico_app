/**
 * MapExplorerScreen
 * Pantalla principal del explorador de canchas con mapa y lista
 */

import React, { useMemo, useState } from "react";
import { View, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { colors, spacing } from "@/styles/theme";
import { Header } from "@/components/layout/Header";
import { SearchBar } from "@/components/ui/SearchBar";
import { ViewToggle } from "../components/ViewToggle";
import { FilterChips } from "@/components/ui/FilterChips";
import { MapTab } from "../components/MapTab";
import { ListTab } from "../components/ListTab";
import { useMapExplorer } from "../hooks/useMapExplorer";
import { useUserLocation } from "../hooks/useUserLocation";
import { BANNER_HEIGHT, TAB_BAR_HEIGHT, useAds } from "@/features/ads";
import { PendingPaymentBanner } from "@/components/ui/PendingPaymentBanner";
import { useActiveSubscription } from "@/features/profile/hooks";
import { useAuthStore } from "@/store/authStore";

export function MapExplorerScreen() {
  const router = useRouter();
  const { canShowAds } = useAds();
  const { user } = useAuthStore();

  const { location: userLocation, isLoading: isLoadingLocation } =
    useUserLocation();

  // Verificar si hay suscripción pendiente
  const { data: activeSubscription } = useActiveSubscription(user?.id);

  const {
    viewMode,
    courts,
    courtMarkers,
    sports,
    selectedSport,
    showOnlyFavorites,
    searchQuery,
    isLoading,
    toggleViewMode,
    selectSport,
    toggleFavorites,
    clearFilters,
    updateSearchQuery,
    refetch,
  } = useMapExplorer(userLocation);

  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleCourtPress = (courtId: string) => {
    router.push(`/courts/${courtId}`);
  };

  // Región inicial del mapa basada en la ubicación del usuario o San José como fallback
  const initialRegion = useMemo(() => {
    if (userLocation) {
      return {
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        latitudeDelta: 0.15,
        longitudeDelta: 0.15,
      };
    }
    // Fallback: San José, Costa Rica
    return {
      latitude: 9.9281,
      longitude: -84.0907,
      latitudeDelta: 0.15,
      longitudeDelta: 0.15,
    };
  }, [userLocation]);

  return (
    <View style={styles.container}>
      <Header title="Canchas" context="player" />

      {/* Banner de pago pendiente */}
      {activeSubscription &&
        activeSubscription.subscription.status === "PENDIENTE_PAGO" && (
          <PendingPaymentBanner subscription={activeSubscription} />
        )}

      <View style={styles.searchContainer}>
        <SearchBar
          value={searchQuery}
          onChangeText={updateSearchQuery}
          placeholder="Buscar por nombre, dirección o deporte..."
        />
      </View>

      <ViewToggle
        viewMode={viewMode}
        onToggle={(mode) => {
          if (mode !== viewMode) {
            toggleViewMode();
          }
        }}
      />

      <FilterChips
        options={sports}
        selectedOption={selectedSport}
        showFavoritesFilter={true}
        favoritesActive={showOnlyFavorites}
        onSelectOption={selectSport}
        onToggleFavorites={toggleFavorites}
        onClearFilters={clearFilters}
      />

      <View
        style={[styles.content, canShowAds && { paddingBottom: BANNER_HEIGHT }]}
      >
        {viewMode === "map" ? (
          <MapTab
            markers={courtMarkers}
            initialRegion={initialRegion}
            userLocation={userLocation}
            isLoading={isLoading || isLoadingLocation}
            onMarkerPress={handleCourtPress}
          />
        ) : (
          <ListTab
            courts={courts}
            isLoading={isLoading}
            onCourtPress={handleCourtPress}
            refreshing={refreshing}
            onRefresh={handleRefresh}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
  searchContainer: {
    paddingHorizontal: spacing[4],
    paddingTop: spacing[3],
    paddingBottom: spacing[2],
    backgroundColor: colors.light.background.primary,
  },
  content: {
    flex: 1,
  },
});
