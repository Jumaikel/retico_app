/**
 * useMapExplorer Hook
 * Hook para gestionar el estado del explorador de canchas
 */

import { useState, useMemo, useEffect } from "react";
import { useSearchCourts } from "@/features/courts/hooks";
import { useAuthStore } from "@/store/authStore";
import { FavoriteCourtsService } from "@/features/courts/services/favorite_courts.service";
import type { ViewMode, CourtMarker } from "../types";
import type { UserLocation } from "./useUserLocation";

export function useMapExplorer(userLocation: UserLocation | null) {
  const [viewMode, setViewMode] = useState<ViewMode>("map");
  const [selectedSport, setSelectedSport] = useState<string | null>(null);
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);
  const [favoriteCourtIds, setFavoriteCourtIds] = useState<Set<number>>(
    new Set(),
  );
  const { user } = useAuthStore();

  // Cargar IDs de canchas favoritas
  useEffect(() => {
    async function loadFavorites() {
      if (!user?.id) {
        setFavoriteCourtIds(new Set());
        return;
      }
      try {
        const favorites = await FavoriteCourtsService.getFavoriteCourts(
          user.id,
        );
        const ids = new Set(favorites.map((f) => f.id));
        setFavoriteCourtIds(ids);
      } catch (err) {
        console.error("Error loading favorites:", err);
      }
    }
    loadFavorites();
  }, [user?.id]);

  // Obtener todas las canchas activas con ubicación del usuario
  const {
    data: courts = [],
    isLoading,
    error,
    refetch,
  } = useSearchCourts({
    userLat: userLocation?.latitude,
    userLng: userLocation?.longitude,
  });

  // Extraer deportes únicos de las canchas
  const sports = useMemo(() => {
    const uniqueSports = new Set<string>();
    courts.forEach((court) => {
      if (court.sportName) {
        uniqueSports.add(court.sportName);
      }
    });
    return Array.from(uniqueSports).map((sportName) => ({
      id: sportName.toLowerCase(),
      name: sportName,
      selected: selectedSport === sportName,
    }));
  }, [courts, selectedSport]);

  // Filtrar canchas por deporte seleccionado y favoritos
  const filteredCourts = useMemo(() => {
    let result = courts;

    // Filtrar por favoritos
    if (showOnlyFavorites) {
      result = result.filter((court) => favoriteCourtIds.has(court.id));
    }

    // Filtrar por deporte
    if (selectedSport) {
      result = result.filter((court) => court.sportName === selectedSport);
    }

    // Ordenar por distancia (si está disponible) y luego por reputación
    result = [...result].sort((a, b) => {
      // Primero ordenar por distancia si está disponible
      if (a.distance !== undefined && b.distance !== undefined) {
        const distanceDiff = a.distance - b.distance;
        if (distanceDiff !== 0) return distanceDiff;
      }

      // Si la distancia es igual o no está disponible, ordenar por reputación
      const repA = a.reputation ?? 0;
      const repB = b.reputation ?? 0;
      if (repA !== repB) return repB - repA; // Mayor reputación primero

      // Si todo es igual, ordenar alfabéticamente
      return a.name.localeCompare(b.name);
    });

    return result;
  }, [courts, selectedSport, showOnlyFavorites, favoriteCourtIds]);

  // Convertir canchas a marcadores para el mapa
  const courtMarkers: CourtMarker[] = useMemo(() => {
    return filteredCourts
      .filter((court) => court.latitude && court.longitude)
      .map((court) => ({
        id: court.id,
        name: court.name,
        latitude: court.latitude,
        longitude: court.longitude,
        sportName: court.sportName,
        pricePerHour: court.pricePerHour,
        active: court.active,
        firstImageUrl: court.firstImageUrl ?? null,
      }));
  }, [filteredCourts]);

  const toggleViewMode = () => {
    setViewMode((prev) => (prev === "map" ? "list" : "map"));
  };

  const selectSport = (sportName: string | null) => {
    setSelectedSport(sportName);
  };

  const toggleFavorites = () => {
    setShowOnlyFavorites((prev) => !prev);
  };

  const clearFilters = () => {
    setSelectedSport(null);
    setShowOnlyFavorites(false);
  };

  return {
    viewMode,
    courts: filteredCourts,
    courtMarkers,
    sports,
    selectedSport,
    showOnlyFavorites,
    isLoading,
    error,
    toggleViewMode,
    selectSport,
    toggleFavorites,
    clearFilters,
    refetch,
  };
}
