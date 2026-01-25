/**
 * useFavoriteCourts Hook
 * Hook para gestionar el estado de canchas favoritas
 */

import { useState, useEffect, useCallback } from "react";
import { FavoriteCourtsService } from "../services/favorite_courts.service";
import type { CourtWithDistance } from "../services/courts.service";

interface UseFavoriteCourtsReturn {
  courts: CourtWithDistance[];
  isLoading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

export function useFavoriteCourts(userId?: number): UseFavoriteCourtsReturn {
  const [courts, setCourts] = useState<CourtWithDistance[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchFavorites = useCallback(async () => {
    if (!userId) {
      setCourts([]);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const data = await FavoriteCourtsService.getFavoriteCourts(userId);
      setCourts(data);
    } catch (err) {
      console.error("Error fetching favorite courts:", err);
      setError(err instanceof Error ? err : new Error("Error desconocido"));
      setCourts([]);
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  return {
    courts,
    isLoading,
    error,
    refetch: fetchFavorites,
  };
}
