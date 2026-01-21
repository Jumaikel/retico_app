/**
 * usePlayerReservationDetail Hook
 * Maneja el detalle de una reservación específica
 */

import { useEffect, useState } from "react";
import type { PlayerReservationDetail } from "../types/player-reservation.types";
import { PlayerReservationsAPI } from "../data/playerReservations.mock";

export function usePlayerReservationDetail(id?: string | null) {
  const [reservation, setReservation] =
    useState<PlayerReservationDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchReservation = async () => {
      setIsLoading(true);
      setError(null);

      if (!id) {
        setError("ID de reservación no proporcionado");
        setIsLoading(false);
        return;
      }

      try {
        const data = await PlayerReservationsAPI.getById(id);
        if (data) {
          setReservation(data);
        } else {
          setError(`Reservación ${id} no encontrada`);
        }
      } catch (err) {
        setError("No se pudo cargar la reservación");
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchReservation();
  }, [id]);

  const cancelReservation = async () => {
    if (!id) return false;
    try {
      const success = await PlayerReservationsAPI.cancel(id);
      if (success && reservation) {
        setReservation({
          ...reservation,
          status: "cancelled",
        });
      }
      return success;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  return {
    reservation,
    isLoading,
    error,
    cancelReservation,
  };
}
