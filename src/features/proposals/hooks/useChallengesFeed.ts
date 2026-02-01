/**
 * useChallengesFeed Hook
 * Obtiene y filtra el feed de retos desde Supabase
 * Soporta paginación infinita y filtros geo
 */

import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useState, useCallback, useMemo } from "react";
import { ChallengesService } from "../challenges";
import type {
  ChallengeFiltersState,
  ChallengeStatusFilter,
  SportFilterValue,
  ChallengeFeedItemVM,
} from "../shared/types";
import type { Sport } from "@/types/entities/sport.entity";
import {
  DISTANCE_FILTER_OPTIONS,
  type Coordinates,
  type DistanceFilterValue,
} from "../utils/geo";

interface UseChallengesFeedOptions {
  currentUserId?: number;
  enabled?: boolean;
  pageSize?: number;
}

interface UseChallengesFeedReturn {
  challenges: ChallengeFeedItemVM[];
  sports: Sport[];
  filters: {
    status: ChallengeStatusFilter;
    sport: SportFilterValue;
    distance: DistanceFilterValue;
    favoritesOnly: boolean;
  };
  isLoading: boolean;
  isRefetching: boolean;
  isFetchingNextPage: boolean;
  error: string | null;
  hasNextPage: boolean;
  totalCount: number;
  setStatusFilter: (status: ChallengeStatusFilter) => void;
  setSportFilter: (sport: SportFilterValue) => void;
  setDistanceFilter: (distance: DistanceFilterValue) => void;
  setFavoritesFilter: (enabled: boolean) => void;
  setUserLocation: (location: Coordinates | null) => void;
  resetFilters: () => void;
  refetch: () => Promise<void>;
  fetchNextPage: () => void;
  distanceFilterOptions: typeof DISTANCE_FILTER_OPTIONS;
}

export function useChallengesFeed(
  options: UseChallengesFeedOptions,
): UseChallengesFeedReturn {
  const { currentUserId, enabled = true, pageSize = 20 } = options;

  // Estado de filtros
  const [statusFilter, setStatusFilter] =
    useState<ChallengeStatusFilter>("all");
  const [sportFilter, setSportFilter] = useState<SportFilterValue>("all");
  const [distanceFilter, setDistanceFilter] =
    useState<DistanceFilterValue>(null);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [userLocation, setUserLocation] = useState<Coordinates | null>(null);

  // Filtros para la query
  const queryFilters: ChallengeFiltersState = useMemo(
    () => ({
      status: statusFilter,
      sportName: sportFilter === "all" ? null : sportFilter,
      favoriteCourtsOnly: favoritesOnly,
    }),
    [statusFilter, sportFilter, favoritesOnly],
  );

  // Parámetros geo - solo pasar ubicación para calcular distancias, sin filtrar por radio
  const geoFilter = useMemo(() => {
    if (!userLocation) return undefined;
    return {
      userLocation,
    };
  }, [userLocation]);

  // Query principal con infinite scroll
  const {
    data: challengesData,
    isLoading: isLoadingChallenges,
    isRefetching,
    isFetchingNextPage,
    error: challengesError,
    refetch,
    fetchNextPage,
    hasNextPage,
  } = useInfiniteQuery({
    queryKey: [
      "challenges",
      "feed",
      queryFilters,
      currentUserId,
      geoFilter,
      pageSize,
    ],
    queryFn: async ({ pageParam = 1 }) =>
      ChallengesService.getChallengeFeed(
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
    staleTime: 30 * 1000, // 30 segundos
  });

  // Aplanar páginas
  const challenges = useMemo(() => {
    if (!challengesData?.pages) return [];
    return challengesData.pages.flatMap((page) => page.challenges);
  }, [challengesData]);

  const totalCount = useMemo(() => {
    if (!challengesData?.pages?.length) return 0;
    return challengesData.pages[0].total;
  }, [challengesData]);

  // Extraer deportes únicos de los challenges disponibles (similar a MapExplorerScreen)
  const sports = useMemo(() => {
    const uniqueSports = new Set<string>();
    challenges.forEach((challenge) => {
      if (challenge.sportName) {
        uniqueSports.add(challenge.sportName);
      }
    });
    return Array.from(uniqueSports).map((sportName) => ({
      id: sportName,
      name: sportName,
    }));
  }, [challenges]);

  // Handlers
  const handleStatusFilterChange = useCallback(
    (status: ChallengeStatusFilter) => {
      setStatusFilter(status);
    },
    [],
  );

  const handleSportFilterChange = useCallback((sport: SportFilterValue) => {
    setSportFilter(sport);
  }, []);

  const handleDistanceFilterChange = useCallback(
    (distance: DistanceFilterValue) => {
      setDistanceFilter(distance);
    },
    [],
  );

  const handleFavoritesFilterChange = useCallback((enabled: boolean) => {
    setFavoritesOnly(enabled);
  }, []);

  const handleUserLocationChange = useCallback(
    (location: Coordinates | null) => {
      setUserLocation(location);
    },
    [],
  );

  const handleResetFilters = useCallback(() => {
    // No reseteamos statusFilter porque está controlado por los tabs
    setSportFilter("all");
    setDistanceFilter(null);
    setFavoritesOnly(false);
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
    challenges,
    sports,
    filters: {
      status: statusFilter,
      sport: sportFilter,
      distance: distanceFilter,
      favoritesOnly,
    },
    isLoading: isLoadingChallenges,
    isRefetching,
    isFetchingNextPage,
    error: challengesError ? String(challengesError) : null,
    hasNextPage: !!hasNextPage,
    totalCount,
    setStatusFilter: handleStatusFilterChange,
    setSportFilter: handleSportFilterChange,
    setDistanceFilter: handleDistanceFilterChange,
    setFavoritesFilter: handleFavoritesFilterChange,
    setUserLocation: handleUserLocationChange,
    resetFilters: handleResetFilters,
    refetch: handleRefetch,
    fetchNextPage: handleFetchNextPage,
    distanceFilterOptions: DISTANCE_FILTER_OPTIONS,
  };
}
