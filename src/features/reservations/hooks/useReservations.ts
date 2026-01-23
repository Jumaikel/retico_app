/**
 * React Query hooks for Reservations
 * Server state management with caching and mutations
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ReservationsService } from "../services/reservations.service";
import { useAuthStore } from "@/store/authStore";
import {
  useReservationFiltersStore,
  type ReservationTab,
  type UIReservationStatus,
} from "../store/reservationFiltersStore";
import type {
  PlayerReservationViewModel,
  PlayerReservationDetailViewModel,
  CreateReservationPayload,
} from "../schemas/reservation.schema";

// ============================================================================
// Query Keys
// ============================================================================

export const reservationKeys = {
  all: ["reservations"] as const,
  lists: () => [...reservationKeys.all, "list"] as const,
  list: (bookerId: number) => [...reservationKeys.lists(), bookerId] as const,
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
 * Hook to fetch player's reservations with filters
 */
export function useMyReservations() {
  const { user } = useAuthStore();
  const {
    activeTab,
    selectedStatuses,
    dateFrom,
    dateTo,
    searchQuery,
    needsOpponent,
  } = useReservationFiltersStore();

  const bookerId = user?.id ?? 0;

  const query = useQuery({
    queryKey: reservationKeys.list(bookerId),
    queryFn: () => ReservationsService.getMyReservations(bookerId),
    enabled: bookerId > 0,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  // Apply client-side filtering
  const filteredReservations = filterReservations(
    query.data ?? [],
    activeTab,
    selectedStatuses,
    dateFrom,
    dateTo,
    searchQuery,
    needsOpponent,
  );

  return {
    ...query,
    reservations: filteredReservations,
    allReservations: query.data ?? [],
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

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Filter reservations based on tab and filters
 */
function filterReservations(
  reservations: PlayerReservationViewModel[],
  tab: ReservationTab,
  statuses: UIReservationStatus[],
  dateFrom: string | null,
  dateTo: string | null,
  searchQuery: string,
  needsOpponent: import("../store/reservationFiltersStore").NeedsOpponentFilter,
): PlayerReservationViewModel[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return reservations.filter((r) => {
    const resDate = new Date(r.dateISO);
    resDate.setHours(0, 0, 0, 0);

    // Tab filter
    if (tab === "upcoming") {
      const isUpcoming = resDate >= today;
      if (!isUpcoming) return false;
    } else if (tab === "history") {
      const isUpcoming = resDate >= today;
      if (isUpcoming) return false;
    }
    // tab === "all" -> no filtrar por fecha

    // Status filter
    if (statuses.length > 0 && !statuses.includes(r.status)) {
      return false;
    }

    // Date range filter
    if (dateFrom) {
      const fromDate = new Date(dateFrom);
      fromDate.setHours(0, 0, 0, 0);
      if (resDate < fromDate) return false;
    }
    if (dateTo) {
      const toDate = new Date(dateTo);
      toDate.setHours(23, 59, 59, 999);
      if (resDate > toDate) return false;
    }

    // Needs opponent filter
    if (needsOpponent === "YES" && !r.needsRival) return false;
    if (needsOpponent === "NO" && r.needsRival) return false;
    // needsOpponent === "ANY" -> no filtrar

    // Search query filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      const matchesCourtName = r.courtName.toLowerCase().includes(query);
      const matchesSportName = r.sportName.toLowerCase().includes(query);
      if (!matchesCourtName && !matchesSportName) return false;
    }

    return true;
  });
}
