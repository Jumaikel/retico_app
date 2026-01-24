/**
 * useCourtFavorite Hook
 * Hook personalizado para gestionar el estado de favorito de una cancha
 */

import { useState, useEffect } from "react";
import { FavoriteService } from "../services/FavoriteService";

interface UseCourtFavoriteResult {
  isFavorite: boolean;
  likesCount: number;
  loading: boolean;
  toggleFavorite: () => Promise<void>;
}

export function useCourtFavorite(
  userId: number | null | undefined,
  courtId: number | null,
): UseCourtFavoriteResult {
  const [isFavorite, setIsFavorite] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [loading, setLoading] = useState(false);

  // Cargar estado inicial y conteo de likes
  useEffect(() => {
    if (!courtId) {
      setIsFavorite(false);
      setLikesCount(0);
      return;
    }

    const loadFavoriteData = async () => {
      setLoading(true);
      try {
        // Cargar conteo de likes
        const count = await FavoriteService.getFavoritesCount(courtId);
        setLikesCount(count);

        // Cargar estado de favorito del usuario si está logueado
        if (userId) {
          const status = await FavoriteService.isFavorite(userId, courtId);
          setIsFavorite(status);
        }
      } catch (error) {
        console.error("Error loading favorite data:", error);
      } finally {
        setLoading(false);
      }
    };

    loadFavoriteData();
  }, [userId, courtId]);

  const toggleFavorite = async () => {
    if (!userId || !courtId) return;

    setLoading(true);
    try {
      const newStatus = await FavoriteService.toggleFavorite(userId, courtId);
      setIsFavorite(newStatus);

      // Actualizar el conteo de likes
      if (newStatus) {
        setLikesCount((prev) => prev + 1);
      } else {
        setLikesCount((prev) => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error("Error toggling favorite:", error);
    } finally {
      setLoading(false);
    }
  };

  return {
    isFavorite,
    likesCount,
    loading,
    toggleFavorite,
  };
}
