/**
 * Rating Utilities
 * Funciones auxiliares para cálculo de ratings
 */

import type { CourtRating } from "../types/courtDetail";

/**
 * Calcula el promedio y conteo de ratings
 */
export function computeRating(ratings: CourtRating[]): {
  avg: number;
  count: number;
} {
  if (!ratings?.length) return { avg: 0, count: 0 };

  const sum = ratings.reduce((acc, r) => acc + r.rating, 0);
  const avg = Math.round((sum / ratings.length) * 10) / 10;

  return {
    avg,
    count: ratings.length,
  };
}
