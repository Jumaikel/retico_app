/**
 * usePlayerReservations Hook
 * Maneja la lista de reservaciones del jugador con tabs y filtros
 */

import { useEffect, useState, useCallback } from "react";
import type {
  PlayerReservationListItem,
  ReservationTab,
  StatusFilters,
} from "../types/player-reservation.types";
import { PlayerReservationsAPI } from "../data/playerReservations.mock";

export function usePlayerReservations() {
  const [tab, setTab] = useState<ReservationTab>("upcoming");
  const [reservations, setReservations] = useState<PlayerReservationListItem[]>(
    [],
  );
  const [allReservations, setAllReservations] = useState<
    PlayerReservationListItem[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFiltersState] = useState<StatusFilters>({});

  const applyFilters = useCallback(
    (items: PlayerReservationListItem[], currentFilters: StatusFilters) => {
      let filtered = items;

      if (currentFilters.statuses && currentFilters.statuses.length > 0) {
        filtered = filtered.filter((r) =>
          currentFilters.statuses!.includes(r.status),
        );
      }

      setReservations(filtered);
    },
    [],
  );

  useEffect(() => {
    const fetchReservations = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await PlayerReservationsAPI.getAll();

        // Filtrar por tab (upcoming/history)
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const filtered = data.filter((r) => {
          const resDate = new Date(r.dateISO);
          resDate.setHours(0, 0, 0, 0);
          const isUpcoming = resDate >= today;
          return tab === "upcoming" ? isUpcoming : !isUpcoming;
        });

        setAllReservations(filtered);
        applyFilters(filtered, filters);
      } catch (err) {
        setError("No se pudieron cargar las reservaciones");
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchReservations();
  }, [tab, applyFilters, filters]);

  const handleFiltersChange = useCallback(
    (newFilters: StatusFilters) => {
      setFiltersState(newFilters);
      applyFilters(allReservations, newFilters);
    },
    [allReservations, applyFilters],
  );

  return {
    reservations,
    tab,
    setTab,
    isLoading,
    error,
    filters,
    setFilters: handleFiltersChange,
  };
}
