/**
 * React Query hooks for Reservations
 * Server state management with caching and mutations
 */

import {
  useQuery,
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { ReservationsService } from "../services/reservations.service";
import { useAuthStore } from "@/store/authStore";
import {
  useReservationFiltersStore,
  type ReservationTab,
  type UIReservationStatus,
} from "../store/reservationFiltersStore";
import type {
  PlayerReservationDetailViewModel,
  CreateReservationPayload,
} from "../schemas/reservation.schema";

// ============================================================================
// Query Keys
// ============================================================================

export const reservationKeys = {
  all: ["reservations"] as const,
  lists: () => [...reservationKeys.all, "list"] as const,
  list: (
    bookerId: number,
    filters?: {
      tab: ReservationTab;
      statuses: UIReservationStatus[];
      needsOpponent: string;
      searchQuery: string;
      dateFrom?: string | null;
      dateTo?: string | null;
    },
  ) => [...reservationKeys.lists(), bookerId, filters] as const,
  details: () => [...reservationKeys.all, "detail"] as const,
  detail: (id: number) => [...reservationKeys.details(), id] as const,
  needingOpponent: () => [...reservationKeys.all, "needingOpponent"] as const,
  availableCourts: (sportId: number, date: string) =>
    [...reservationKeys.all, "availableCourts", sportId, date] as const,
  sports: () => [...reservationKeys.all, "sports"] as const,
};

// ============================================================================
// Hooks
// ============================================================================

/**
 * Hook to fetch player's reservations with server-side filtering and pagination
 */
export function useMyReservations() {
  const { user } = useAuthStore();
  const {
    activeTab,
    selectedStatuses,
    needsOpponent,
    searchQuery,
    dateFrom,
    dateTo,
  } = useReservationFiltersStore();

  const bookerId = user?.id ?? 0;
  const PAGE_SIZE = 20;

  const query = useInfiniteQuery({
    queryKey: reservationKeys.list(bookerId, {
      tab: activeTab,
      statuses: selectedStatuses,
      needsOpponent,
      searchQuery,
      dateFrom,
      dateTo,
    }),
    queryFn: ({ pageParam = 0 }) =>
      ReservationsService.getMyReservationsWithFilters({
        userId: bookerId,
        tab: activeTab,
        statuses: selectedStatuses,
        needsOpponent,
        searchQuery: searchQuery.trim() || undefined,
        dateFrom,
        dateTo,
        pageSize: PAGE_SIZE,
        offset: pageParam,
      }),
    enabled: bookerId > 0,
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      const loadedCount = allPages.reduce(
        (acc, page) => acc + page.data.length,
        0,
      );
      // If we got less than PAGE_SIZE, there are no more pages
      if (lastPage.data.length < PAGE_SIZE) return undefined;
      // If we've loaded all items, no more pages
      if (loadedCount >= lastPage.count) return undefined;
      // Return next offset
      return loadedCount;
    },
    staleTime: 1000 * 60 * 2, // 2 minutes
  });

  // Flatten all pages into a single array
  const reservations = query.data?.pages.flatMap((page) => page.data) ?? [];
  const totalCount = query.data?.pages[0]?.count ?? 0;

  return {
    reservations,
    totalCount,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isRefetching: query.isRefetching,
    isFetchingNextPage: query.isFetchingNextPage,
    hasNextPage: query.hasNextPage,
    fetchNextPage: query.fetchNextPage,
    refetch: query.refetch,
    error: query.error,
  };
}

/**
 * Hook to fetch a single reservation detail
 */
export function useReservationDetail(id: number | null) {
  return useQuery({
    queryKey: reservationKeys.detail(id ?? 0),
    queryFn: () =>
      id ? ReservationsService.getReservationById(id) : Promise.resolve(null),
    enabled: id !== null && id > 0,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}

/**
 * Hook to create a new reservation
 */
export function useCreateReservationLegacy() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  return useMutation({
    mutationFn: (payload: CreateReservationPayload) => {
      // Add player_id from auth to payload
      const fullPayload = {
        ...payload,
        player_id: user?.id ?? 0,
      };
      return ReservationsService.createReservation(fullPayload);
    },
    onSuccess: () => {
      // Invalidate reservations list
      queryClient.invalidateQueries({ queryKey: reservationKeys.lists() });
      // Invalidate available courts
      queryClient.invalidateQueries({
        queryKey: reservationKeys.all,
        predicate: (query) => query.queryKey[2] === "availableCourts",
      });
    },
  });
}

/**
 * Hook to cancel a reservation
 */
export function useCancelReservation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => ReservationsService.cancelReservation(id),
    onSuccess: (_, id) => {
      // Invalidate the specific reservation
      queryClient.invalidateQueries({ queryKey: reservationKeys.detail(id) });
      // Invalidate the list
      queryClient.invalidateQueries({ queryKey: reservationKeys.lists() });
    },
    onMutate: async (id) => {
      // Optimistic update
      await queryClient.cancelQueries({ queryKey: reservationKeys.detail(id) });

      const previousData =
        queryClient.getQueryData<PlayerReservationDetailViewModel>(
          reservationKeys.detail(id),
        );

      if (previousData) {
        queryClient.setQueryData<PlayerReservationDetailViewModel>(
          reservationKeys.detail(id),
          { ...previousData, status: "cancelled" },
        );
      }

      return { previousData };
    },
    onError: (_, id, context) => {
      // Rollback on error
      if (context?.previousData) {
        queryClient.setQueryData(
          reservationKeys.detail(id),
          context.previousData,
        );
      }
    },
  });
}

/**
 * Hook to update/reschedule a reservation
 */
export function useUpdateReservation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      id: number;
      date?: string;
      startTime?: string;
      endTime?: string;
      comment?: string | null;
    }) => ReservationsService.updateReservation(params),
    onSuccess: (_, variables) => {
      // Invalidate detail and list queries
      queryClient.invalidateQueries({
        queryKey: reservationKeys.detail(variables.id),
      });
      queryClient.invalidateQueries({ queryKey: reservationKeys.lists() });
    },
  });
}

/**
 * Hook to fetch reservations needing opponent
 */
export function useReservationsNeedingOpponent() {
  return useQuery({
    queryKey: reservationKeys.needingOpponent(),
    queryFn: () => ReservationsService.getReservationsNeedingOpponent(),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

/**
 * Hook to fetch available sports
 */
export function useSports() {
  return useQuery({
    queryKey: reservationKeys.sports(),
    queryFn: () => ReservationsService.getSports(),
    staleTime: 1000 * 60 * 60, // 1 hour (sports rarely change)
  });
}

/**
 * Hook to fetch available courts for booking
 */
export function useAvailableCourts(sportId: number, date: string) {
  return useQuery({
    queryKey: reservationKeys.availableCourts(sportId, date),
    queryFn: () => ReservationsService.getAvailableCourts(sportId, date),
    enabled: sportId > 0 && date.length > 0,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}
