/**
 * useMapExplorer Hook
 * Hook para gestionar el estado del explorador de canchas
 */

import { useState, useMemo } from "react";
import { useSearchCourts } from "@/features/courts/hooks";
import type { ViewMode, CourtMarker } from "../types";
import type { UserLocation } from "./useUserLocation";

export function useMapExplorer(userLocation: UserLocation | null) {
  const [viewMode, setViewMode] = useState<ViewMode>("map");
  const [selectedSport, setSelectedSport] = useState<string | null>(null);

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

  // Filtrar canchas por deporte seleccionado
  const filteredCourts = useMemo(() => {
    let result = selectedSport
      ? courts.filter((court) => court.sportName === selectedSport)
      : courts;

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
  }, [courts, selectedSport]);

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

  const clearFilters = () => {
    setSelectedSport(null);
  };

  return {
    viewMode,
    courts: filteredCourts,
    courtMarkers,
    sports,
    selectedSport,
    isLoading,
    error,
    toggleViewMode,
    selectSport,
    clearFilters,
    refetch,
  };
}
