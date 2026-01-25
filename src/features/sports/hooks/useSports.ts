/**
 * useSports Hook
 * Hook para cargar y gestionar la lista de deportes disponibles
 */

import { useState, useEffect } from "react";
import { SportsRepositoryImpl } from "@/datasources/repositories/sports.repository.impl";
import type { Sport } from "@/types/entities/sport.entity";

const sportsRepo = new SportsRepositoryImpl();

export interface UseSportsResult {
  sports: Sport[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useSports(): UseSportsResult {
  const [sports, setSports] = useState<Sport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSports = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await sportsRepo.getAll();
      setSports(data);
    } catch (err) {
      console.error("Error fetching sports:", err);
      setError("No se pudieron cargar los deportes");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSports();
  }, []);

  return {
    sports,
    loading,
    error,
    refetch: fetchSports,
  };
}
