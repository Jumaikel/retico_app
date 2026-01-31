/**
 * usePlayerRatingByReservation Hook
 * Hook para gestionar calificaciones de jugadores por reserva
 * Permite al admin calificar al jugador que hizo la reserva
 */

import { useState, useEffect } from "react";
import { PlayerRatingsRepositoryImpl } from "@/datasources/repositories/player_ratings.repository.impl";
import type { PlayerRating } from "@/types/entities/player_rating.entity";

const playerRatingsRepo = new PlayerRatingsRepositoryImpl();

interface UsePlayerRatingByReservationProps {
  userId: number | null | undefined;
  reservationId: number | null | undefined;
}

export function usePlayerRatingByReservation({
  userId,
  reservationId,
}: UsePlayerRatingByReservationProps) {
  const [rating, setRating] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setRating(null);
      return;
    }

    const loadRating = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const ratings = await playerRatingsRepo.getByUserId(userId);

        // Calcular promedio si existen calificaciones
        if (ratings.length > 0) {
          const average =
            ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length;
          setRating(average);
        } else {
          setRating(null);
        }
      } catch (err) {
        console.error("Error loading player rating:", err);
        setError(
          err instanceof Error
            ? err.message
            : "Error al cargar la calificación del jugador",
        );
        setRating(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadRating();
  }, [userId]);

  const createRating = async (ratingValue: number): Promise<boolean> => {
    if (!userId) {
      setError("Usuario no válido");
      return false;
    }

    if (ratingValue < 1 || ratingValue > 5) {
      setError("La calificación debe estar entre 1 y 5");
      return false;
    }

    setIsLoading(true);
    setError(null);

    try {
      const newRating: Omit<PlayerRating, "id"> = {
        userId: userId,
        rating: ratingValue,
        date: new Date().toISOString(),
      };

      await playerRatingsRepo.create(newRating);

      // Recargar el promedio actualizado
      const ratings = await playerRatingsRepo.getByUserId(userId);
      if (ratings.length > 0) {
        const average =
          ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length;
        setRating(average);
      }

      return true;
    } catch (err) {
      console.error("Error creating player rating:", err);
      setError(
        err instanceof Error ? err.message : "Error al crear la calificación",
      );
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    rating,
    isLoading,
    error,
    createRating,
  };
}
