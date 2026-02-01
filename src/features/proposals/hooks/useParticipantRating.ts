/**
 * useParticipantRating Hook
 * Hook para gestionar calificaciones de participantes en propuestas
 * Permite al organizador calificar a los participantes confirmados
 */

import { useState } from "react";
import { PlayerRatingsRepositoryImpl } from "@/datasources/repositories/player_ratings.repository.impl";
import type { PlayerRating } from "@/types/entities/player_rating.entity";

const playerRatingsRepo = new PlayerRatingsRepositoryImpl();

interface UseParticipantRatingProps {
  onSuccess?: () => void;
}

export function useParticipantRating({
  onSuccess,
}: UseParticipantRatingProps = {}) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const rateParticipant = async (
    userId: number,
    ratingValue: number,
    ratedById: number,
  ): Promise<boolean> => {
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
        ...(ratedById && { ratedById: ratedById }),
      };

      await playerRatingsRepo.create(newRating);

      if (onSuccess) {
        onSuccess();
      }

      return true;
    } catch (err) {
      console.error("Error rating participant:", err);
      setError(
        err instanceof Error ? err.message : "Error al crear la calificación",
      );
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    rateParticipant,
    isLoading,
    error,
  };
}
