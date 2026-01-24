/**
 * useProposalsList Hook
 * Fetches and filters proposals from Supabase
 */

import { useQuery } from "@tanstack/react-query";
import { useState, useCallback, useMemo } from "react";
import { ProposalsService } from "../services";
import type { ProposalFilters } from "../schemas";
import type { ProposalListItemVM } from "../utils/proposalMappers";
import type { Sport } from "@/types/entities/sport.entity";
import type {
  ProposalStatusFilter,
  SportFilter,
} from "../components/FilterChips";

interface UseProposalsListOptions {
  currentUserId?: number;
  enabled?: boolean;
}

interface UseProposalsListReturn {
  proposals: ProposalListItemVM[];
  sports: Sport[];
  filters: {
    status: ProposalStatusFilter;
    sport: SportFilter;
  };
  isLoading: boolean;
  isRefetching: boolean;
  error: string | null;
  setStatusFilter: (status: ProposalStatusFilter) => void;
  setSportFilter: (sport: SportFilter) => void;
  resetFilters: () => void;
  refetch: () => Promise<void>;
}

export function useProposalsList(
  options: UseProposalsListOptions,
): UseProposalsListReturn {
  const { currentUserId, enabled = true } = options;

  // Local filter state
  const [statusFilter, setStatusFilter] =
    useState<ProposalStatusFilter>("all");
  const [sportFilter, setSportFilter] = useState<SportFilter>("all");

  // Memoize the filters for the query
  const queryFilters: ProposalFilters = useMemo(
    () => ({
      status: statusFilter,
      sportId: sportFilter === "all" ? null : sportFilter,
    }),
    [statusFilter, sportFilter],
  );

  // Main proposals query
  const {
    data: proposalsData,
    isLoading: isLoadingProposals,
    isRefetching,
    error: proposalsError,
    refetch,
  } = useQuery({
    queryKey: ["proposals", "list", queryFilters, currentUserId],
    queryFn: () => ProposalsService.getList(queryFilters, currentUserId),
    enabled: enabled && !!currentUserId,
    staleTime: 30 * 1000, // 30 seconds
  });

  // Sports query (for filter chips)
  const { data: sportsData, isLoading: isLoadingSports } = useQuery({
    queryKey: ["sports"],
    queryFn: () => ProposalsService.getSports(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Handlers
  const handleStatusFilterChange = useCallback(
    (status: ProposalStatusFilter) => {
      setStatusFilter(status);
    },
    [],
  );

  const handleSportFilterChange = useCallback((sport: SportFilter) => {
    setSportFilter(sport);
  }, []);

  const handleResetFilters = useCallback(() => {
    setStatusFilter("all");
    setSportFilter("all");
  }, []);

  const handleRefetch = useCallback(async () => {
    await refetch();
  }, [refetch]);

  return {
    proposals: proposalsData?.proposals ?? [],
    sports: sportsData ?? [],
    filters: {
      status: statusFilter,
      sport: sportFilter,
    },
    isLoading: isLoadingProposals || isLoadingSports,
    isRefetching,
    error: proposalsError ? (proposalsError as Error).message : null,
    setStatusFilter: handleStatusFilterChange,
    setSportFilter: handleSportFilterChange,
    resetFilters: handleResetFilters,
    refetch: handleRefetch,
  };
}
