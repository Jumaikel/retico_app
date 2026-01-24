/**
 * useProposalsList Hook
 * Fetches and filters proposals from Supabase
 * Supports pagination and geo filtering
 */

import { useQuery, useInfiniteQuery } from "@tanstack/react-query";
import { useState, useCallback, useMemo } from "react";
import { ProposalsService } from "../services";
import type { ProposalFilters } from "../schemas";
import type { ProposalListItemVM } from "../utils/proposalMappers";
import type { Sport } from "@/types/entities/sport.entity";
import type {
  ProposalStatusFilter,
  SportFilter,
} from "../components/FilterChips";
import {
  DISTANCE_FILTER_OPTIONS,
  type Coordinates,
  type DistanceFilterValue,
} from "../utils/geo";

interface UseProposalsListOptions {
  currentUserId?: number;
  enabled?: boolean;
  pageSize?: number;
}

interface UseProposalsListReturn {
  proposals: ProposalListItemVM[];
  sports: Sport[];
  filters: {
    status: ProposalStatusFilter;
    sport: SportFilter;
    distance: DistanceFilterValue;
  };
  isLoading: boolean;
  isRefetching: boolean;
  isFetchingNextPage: boolean;
  error: string | null;
  hasNextPage: boolean;
  totalCount: number;
  setStatusFilter: (status: ProposalStatusFilter) => void;
  setSportFilter: (sport: SportFilter) => void;
  setDistanceFilter: (distance: DistanceFilterValue) => void;
  setUserLocation: (location: Coordinates | null) => void;
  resetFilters: () => void;
  refetch: () => Promise<void>;
  fetchNextPage: () => void;
  distanceFilterOptions: typeof DISTANCE_FILTER_OPTIONS;
}

export function useProposalsList(
  options: UseProposalsListOptions,
): UseProposalsListReturn {
  const { currentUserId, enabled = true, pageSize = 20 } = options;

  // Local filter state
  const [statusFilter, setStatusFilter] = useState<ProposalStatusFilter>("all");
  const [sportFilter, setSportFilter] = useState<SportFilter>("all");
  const [distanceFilter, setDistanceFilter] =
    useState<DistanceFilterValue>(null);
  const [userLocation, setUserLocation] = useState<Coordinates | null>(null);

  // Memoize the filters for the query
  const queryFilters: ProposalFilters = useMemo(
    () => ({
      status: statusFilter,
      sportId: sportFilter === "all" ? null : sportFilter,
    }),
    [statusFilter, sportFilter],
  );

  // Geo filter params
  const geoFilter = useMemo(() => {
    if (!distanceFilter || !userLocation) return undefined;
    return {
      userLocation,
      radiusKm: distanceFilter,
    };
  }, [distanceFilter, userLocation]);

  // Main proposals query with infinite scrolling
  const {
    data: proposalsData,
    isLoading: isLoadingProposals,
    isRefetching,
    isFetchingNextPage,
    error: proposalsError,
    refetch,
    fetchNextPage,
    hasNextPage,
  } = useInfiniteQuery({
    queryKey: [
      "proposals",
      "list",
      queryFilters,
      currentUserId,
      geoFilter,
      pageSize,
    ],
    queryFn: async ({ pageParam = 1 }) =>
      ProposalsService.getList(
        queryFilters,
        currentUserId,
        { page: pageParam, pageSize },
        geoFilter,
      ),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.hasMore) {
        return allPages.length + 1;
      }
      return undefined;
    },
    enabled: enabled && !!currentUserId,
    staleTime: 30 * 1000, // 30 seconds
  });

  // Sports query (for filter chips)
  const { data: sportsData, isLoading: isLoadingSports } = useQuery({
    queryKey: ["sports"],
    queryFn: () => ProposalsService.getSports(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Flatten pages into single array
  const proposals = useMemo(() => {
    if (!proposalsData?.pages) return [];
    return proposalsData.pages.flatMap((page) => page.proposals);
  }, [proposalsData]);

  const totalCount = useMemo(() => {
    if (!proposalsData?.pages?.length) return 0;
    return proposalsData.pages[0].total;
  }, [proposalsData]);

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

  const handleDistanceFilterChange = useCallback(
    (distance: DistanceFilterValue) => {
      setDistanceFilter(distance);
    },
    [],
  );

  const handleSetUserLocation = useCallback((location: Coordinates | null) => {
    setUserLocation(location);
  }, []);

  const handleResetFilters = useCallback(() => {
    setStatusFilter("all");
    setSportFilter("all");
    setDistanceFilter(null);
  }, []);

  const handleRefetch = useCallback(async () => {
    await refetch();
  }, [refetch]);

  const handleFetchNextPage = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return {
    proposals,
    sports: sportsData ?? [],
    filters: {
      status: statusFilter,
      sport: sportFilter,
      distance: distanceFilter,
    },
    isLoading: isLoadingProposals || isLoadingSports,
    isRefetching,
    isFetchingNextPage,
    error: proposalsError ? (proposalsError as Error).message : null,
    hasNextPage: !!hasNextPage,
    totalCount,
    setStatusFilter: handleStatusFilterChange,
    setSportFilter: handleSportFilterChange,
    setDistanceFilter: handleDistanceFilterChange,
    setUserLocation: handleSetUserLocation,
    resetFilters: handleResetFilters,
    refetch: handleRefetch,
    fetchNextPage: handleFetchNextPage,
    distanceFilterOptions: DISTANCE_FILTER_OPTIONS,
  };
}
