/**
 * useAdminChallengesFeed Hook
 * Obtiene el feed de retos filtrados por las canchas del administrador
 * Similar a useChallengesFeed pero solo muestra retos de canchas propias
 */

import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useState, useCallback, useMemo } from "react";
import { ChallengesService } from "../challenges";
import type {
  ChallengeFiltersState,
  SportFilterValue,
  ChallengeFeedItemVM,
} from "../shared/types";

interface UseAdminChallengesFeedOptions {
  adminId: number;
  enabled?: boolean;
  pageSize?: number;
}

interface UseAdminChallengesFeedReturn {
  challenges: ChallengeFeedItemVM[];
  sports: Array<{ id: string | number; name: string }>;
  filters: {
    sport: SportFilterValue;
  };
  isLoading: boolean;
  isRefetching: boolean;
  isFetchingNextPage: boolean;
  error: string | null;
  hasNextPage: boolean;
  totalCount: number;
  setSportFilter: (sport: SportFilterValue) => void;
  resetFilters: () => void;
  refetch: () => Promise<void>;
  fetchNextPage: () => void;
}

export function useAdminChallengesFeed(
  options: UseAdminChallengesFeedOptions,
): UseAdminChallengesFeedReturn {
  const { adminId, enabled = true, pageSize = 20 } = options;

  // Estado de filtros (solo deporte para admin)
  const [sportFilter, setSportFilter] = useState<SportFilterValue>("all");

  // Filtros para la query
  const queryFilters = useMemo(
    () => ({
      sportName: sportFilter === "all" ? null : sportFilter,
    }),
    [sportFilter],
  );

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
    queryKey: ["challenges", "admin-feed", adminId, queryFilters],
    queryFn: async ({ pageParam = 1 }) => {
      const result = await ChallengesService.getAdminChallengeFeed(
        adminId,
        queryFilters,
        { page: pageParam, pageSize },
      );
      return result;
    },
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? lastPage.page + 1 : undefined,
    initialPageParam: 1,
    enabled: enabled && !!adminId,
  });

  // Query de deportes
  const {
    data: sportsData,
    isLoading: isLoadingSports,
    error: sportsError,
  } = useQuery({
    queryKey: ["sports"],
    queryFn: () => ChallengesService.getSports(),
    enabled,
  });

  // Combinar challenges de todas las páginas
  const allChallenges = useMemo(
    () => challengesData?.pages.flatMap((page) => page.challenges || []) || [],
    [challengesData],
  );

  // Total count de la primera página
  const totalCount = challengesData?.pages[0]?.total ?? 0;

  // Handlers
  const handleResetFilters = useCallback(() => {
    setSportFilter("all");
  }, []);

  const handleRefetch = useCallback(async () => {
    await refetch();
  }, [refetch]);

  const handleFetchNextPage = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Manejo de errores
  const error = challengesError?.message || sportsError?.message || null;

  return {
    challenges: allChallenges,
    sports: sportsData || [],
    filters: {
      sport: sportFilter,
    },
    isLoading: isLoadingChallenges || isLoadingSports,
    isRefetching,
    isFetchingNextPage,
    error,
    hasNextPage: hasNextPage ?? false,
    totalCount,
    setSportFilter,
    resetFilters: handleResetFilters,
    refetch: handleRefetch,
    fetchNextPage: handleFetchNextPage,
  };
}
