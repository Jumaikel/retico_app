/**
 * useProposals Hook
 * Maneja el estado y lógica de la lista de propuestas
 */

import { useState, useMemo, useCallback } from "react";
import {
  mockProposals,
  mockSports,
  type ProposalVM,
  type ProposalsFilters,
  type ProposalFilter,
  type SportFilter,
  defaultFilters,
} from "../data/proposals.mock";

interface UseProposalsReturn {
  proposals: ProposalVM[];
  filteredProposals: ProposalVM[];
  sports: typeof mockSports;
  filters: ProposalsFilters;
  isLoading: boolean;
  error: string | null;
  setStatusFilter: (status: ProposalFilter) => void;
  setSportFilter: (sport: SportFilter) => void;
  setDateFilter: (date?: string) => void;
  resetFilters: () => void;
  refreshProposals: () => Promise<void>;
}

export function useProposals(currentUserId: number = 1): UseProposalsReturn {
  const [proposals] = useState<ProposalVM[]>(mockProposals);
  const [filters, setFilters] = useState<ProposalsFilters>(defaultFilters);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filteredProposals = useMemo(() => {
    let result = [...proposals];

    // Filter by status
    if (filters.status !== "all") {
      switch (filters.status) {
        case "open":
          result = result.filter((p) => p.status === "open");
          break;
        case "my_proposals":
          result = result.filter((p) => p.organizer.id === currentUserId);
          break;
        case "applied":
          result = result.filter(
            (p) =>
              p.pendingParticipants.some((part) => part.id === currentUserId) ||
              p.confirmedParticipants.some((part) => part.id === currentUserId),
          );
          break;
      }
    }

    // Filter by sport
    if (filters.sport !== "all") {
      result = result.filter((p) => p.sport.id === filters.sport);
    }

    // Filter by date
    if (filters.date) {
      result = result.filter((p) => p.date === filters.date);
    }

    // Sort by date (nearest first)
    result.sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    );

    return result;
  }, [proposals, filters, currentUserId]);

  const setStatusFilter = useCallback((status: ProposalFilter) => {
    setFilters((prev) => ({ ...prev, status }));
  }, []);

  const setSportFilter = useCallback((sport: SportFilter) => {
    setFilters((prev) => ({ ...prev, sport }));
  }, []);

  const setDateFilter = useCallback((date?: string) => {
    setFilters((prev) => ({ ...prev, date }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(defaultFilters);
  }, []);

  const refreshProposals = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Simular llamada a API
      await new Promise((resolve) => setTimeout(resolve, 1000));
      // En producción, aquí se llamaría a Supabase
    } catch (err) {
      console.error(err);
      setError("Error al cargar propuestas");
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    proposals,
    filteredProposals,
    sports: mockSports,
    filters,
    isLoading,
    error,
    setStatusFilter,
    setSportFilter,
    setDateFilter,
    resetFilters,
    refreshProposals,
  };
}
