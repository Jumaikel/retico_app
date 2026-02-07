/**
 * Create Reservation Hook
 * Hook de React Query para crear reservas con mutación
 */

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ReservationsService } from "../services/reservations.service";
import { reservationKeys } from "./useReservations";
import { useCreateReservationStore } from "../store/createReservationStore";
import type { CreateReservationPayload } from "../schemas/reservation.schema";

// ============================================================================
// Types
// ============================================================================

export interface CreateReservationParams {
  courtId: number;
  playerId: number;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  needsOpponent: boolean;
  missingPlayersCount?: number;
  opponentComment?: string;
}

// ============================================================================
// Hook
// ============================================================================

export function useCreateReservation() {
  const queryClient = useQueryClient();
  const resetFlow = useCreateReservationStore((state) => state.resetFlow);

  return useMutation({
    mutationFn: async (params: CreateReservationParams) => {
      const payload: CreateReservationPayload = {
        court_id: params.courtId,
        player_id: params.playerId,
        date: params.date,
        start_time: params.startTime,
        end_time: params.endTime,
        status: "PENDIENTE",
        needs_opponent: params.needsOpponent,
        missing_players_count: params.missingPlayersCount ?? 0,
        opponent_comment: params.opponentComment ?? "",
      };

      return ReservationsService.createReservation(payload);
    },
    onSuccess: () => {
      // Invalidar cache de reservaciones para refrescar la lista
      queryClient.invalidateQueries({ queryKey: reservationKeys.all });

      // Invalidar cache de retos/challenges para refrescar si se creó un reto
      queryClient.invalidateQueries({ queryKey: ["challenges"] });

      // Reset del store del flujo de creación
      resetFlow();
    },
    onError: (error) => {
      console.error(
        "[useCreateReservation] Error creating reservation:",
        error,
      );
    },
  });
}

/**
 * Hook helper que construye los parámetros de creación desde el store
 */
export function useBuildCreateParams(
  playerId: number,
): CreateReservationParams | null {
  const store = useCreateReservationStore();

  if (!store.selectedCourt || !store.selectedDate || !store.selectedTimeSlot) {
    return null;
  }

  return {
    courtId: store.selectedCourt.id,
    playerId,
    date: store.selectedDate,
    startTime: store.selectedTimeSlot.start,
    endTime: store.selectedTimeSlot.end,
    needsOpponent: store.needsOpponent,
    missingPlayersCount: store.missingPlayersCount,
    opponentComment: store.opponentComment,
  };
}
