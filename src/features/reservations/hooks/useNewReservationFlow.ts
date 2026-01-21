/**
 * useNewReservationFlow Hook
 * Gestiona el flujo de 3 pasos para crear una nueva reserva
 */

import { useState, useCallback } from "react";
import type {
  ReservationFilters,
  CourtsAvailabilityListItem,
  BookingSummary,
  Sport,
} from "../types/player-reservation.types";
import { PlayerReservationsAPI } from "../data/playerReservations.mock";

interface NewReservationFlowState {
  // Paso 1: Filtros
  filters: ReservationFilters;
  isLoadingSports: boolean;
  sports: Sport[];

  // Paso 2: Disponibilidad
  availableCourts: CourtsAvailabilityListItem[];
  isLoadingCourts: boolean;
  selectedCourtId?: string;

  // Paso 3: Confirmación
  selectedTimeSlot?: { start: string; end: string };
  bookingSummary?: BookingSummary;
  isCreatingReservation: boolean;
  reservationError?: string;
}

const initialFilters: ReservationFilters = {
  sportId: undefined,
  sportName: "",
  date: "",
  startTime: undefined,
  zone: undefined,
  maxPricePerHour: undefined,
  needsOpponent: false,
  missingPlayers: 0,
};

export function useNewReservationFlow() {
  const [state, setState] = useState<NewReservationFlowState>({
    filters: initialFilters,
    isLoadingSports: false,
    sports: [],
    availableCourts: [],
    isLoadingCourts: false,
    isCreatingReservation: false,
  });

  /**
   * Carga los deportes disponibles (ejecutar en Paso 1)
   */
  const loadSports = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoadingSports: true }));
    try {
      const sports = await PlayerReservationsAPI.getSports();
      setState((prev) => ({ ...prev, sports, isLoadingSports: false }));
    } catch (error) {
      console.error("Error loading sports:", error);
      setState((prev) => ({ ...prev, isLoadingSports: false }));
    }
  }, []);

  /**
   * Actualiza los filtros de búsqueda
   */
  const setFilters = useCallback((filters: ReservationFilters) => {
    setState((prev) => ({ ...prev, filters }));
  }, []);

  /**
   * Busca canchas disponibles según los filtros (Paso 1 → Paso 2)
   */
  const searchCourts = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoadingCourts: true }));
    try {
      const courts = await PlayerReservationsAPI.getAvailableCourts(
        state.filters,
      );
      setState((prev) => ({
        ...prev,
        availableCourts: courts,
        isLoadingCourts: false,
      }));
      return courts.length > 0;
    } catch (error) {
      console.error("Error searching courts:", error);
      setState((prev) => ({ ...prev, isLoadingCourts: false }));
      return false;
    }
  }, [state.filters]);

  /**
   * Selecciona una cancha
   */
  const selectCourt = useCallback((courtId: string) => {
    setState((prev) => ({ ...prev, selectedCourtId: courtId }));
  }, []);

  /**
   * Selecciona un slot de tiempo y prepara el resumen
   */
  const selectTimeSlot = useCallback(
    (startTime: string, endTime: string) => {
      const court = state.availableCourts.find(
        (c) => c.id === state.selectedCourtId,
      );

      if (!court) return;

      const summary: BookingSummary = {
        courtName: court.name,
        courtLocation: court.location,
        sportName: court.sportName,
        date: state.filters.date || "",
        startTime,
        endTime,
        pricePerHour: court.pricePerHour,
        totalPrice: court.pricePerHour,
        needsOpponent: state.filters.needsOpponent || false,
      };

      setState((prev) => ({
        ...prev,
        selectedTimeSlot: { start: startTime, end: endTime },
        bookingSummary: summary,
      }));
    },
    [state.availableCourts, state.selectedCourtId, state.filters],
  );

  /**
   * Confirma y crea la reserva
   */
  const confirmReservation = useCallback(async () => {
    setState((prev) => ({ ...prev, isCreatingReservation: true }));
    try {
      const result = await PlayerReservationsAPI.createReservation({
        courtId: state.selectedCourtId,
        ...state.filters,
        ...state.selectedTimeSlot,
      });
      setState((prev) => ({ ...prev, isCreatingReservation: false }));
      return result;
    } catch (error) {
      console.error("Error creating reservation:", error);
      setState((prev) => ({
        ...prev,
        isCreatingReservation: false,
        reservationError: "No se pudo crear la reserva",
      }));
      return null;
    }
  }, [state.selectedCourtId, state.filters, state.selectedTimeSlot]);

  /**
   * Resetea el flujo completo
   */
  const resetFlow = useCallback(() => {
    setState({
      filters: initialFilters,
      isLoadingSports: false,
      sports: state.sports, // Mantener deportes cargados
      availableCourts: [],
      isLoadingCourts: false,
      isCreatingReservation: false,
    });
  }, [state.sports]);

  return {
    ...state,
    loadSports,
    setFilters,
    searchCourts,
    selectCourt,
    selectTimeSlot,
    confirmReservation,
    resetFlow,
  };
}
