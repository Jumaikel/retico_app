/**
 * usePlayerBookings Hook
 * Hook para gestionar las reservas del jugador
 * Carga las reservas del usuario logueado y las transforma al formato Booking
 */

import { useState, useEffect } from "react";
import { ReservationsRepositoryImpl } from "@/datasources/repositories/reservations.repository.impl";
import { CourtsRepositoryImpl } from "@/datasources/repositories/courts.repository.impl";
import { SportsRepositoryImpl } from "@/datasources/repositories/sports.repository.impl";
import type { Court } from "@/types/entities/court.entity";
import type { Sport } from "@/types/entities/sport.entity";
import { Booking, BookingStatus } from "../types";
import { ReservationStatus } from "@/types/enums/ReservationStatus";
import { YesNo } from "@/types/enums/UserRole";
import { useAuthStore } from "@/store/authStore";

const reservationsRepo = new ReservationsRepositoryImpl();
const courtsRepo = new CourtsRepositoryImpl();
const sportsRepo = new SportsRepositoryImpl();

/**
 * Mapea el estado de reserva de la DB al estado de Booking
 */
function mapReservationStatus(
  status: ReservationStatus | null | undefined,
): BookingStatus {
  switch (status) {
    case ReservationStatus.ACCEPTED:
      return "accepted";
    case ReservationStatus.REJECTED:
      return "rejected";
    case ReservationStatus.CANCELLED:
      return "cancelled";
    case ReservationStatus.NO_SHOW:
      return "no-show";
    case ReservationStatus.PAID:
      return "confirmed";
    case ReservationStatus.PENDING:
    default:
      return "pending";
  }
}

/**
 * Formatea la hora de inicio y fin
 */
function formatTimeRange(startTime: string, endTime: string): string {
  // Asume formato HH:mm:ss, extraer HH:mm
  const start = startTime.substring(0, 5);
  const end = endTime.substring(0, 5);
  return `${start} - ${end}`;
}

interface UsePlayerBookingsResult {
  bookings: Booking[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  cancelBooking: (id: string) => Promise<void>;
}

export function usePlayerBookings(): UsePlayerBookingsResult {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const user = useAuthStore((state) => state.user);

  /**
   * Carga todas las reservas del usuario logueado
   */
  const loadBookings = async () => {
    try {
      setLoading(true);
      setError(null);

      // Verificar que hay usuario logueado
      if (!user?.id) {
        setError("No hay usuario autenticado");
        setBookings([]);
        return;
      }

      // Cargar reservas del usuario (bookerId es el usuario que hace la reserva)
      const reservations = await reservationsRepo.getByBookerId(user.id);

      if (reservations.length === 0) {
        setBookings([]);
        return;
      }

      // Obtener IDs únicos de canchas
      const courtIds = [
        ...new Set(reservations.map((r: any) => r.courtId as number)),
      ];

      // Cargar canchas y deportes en paralelo
      const [courts, sports] = await Promise.all([
        Promise.all(courtIds.map((id: number) => courtsRepo.getById(id))),
        sportsRepo.getAll(),
      ]);

      // Crear mapas para acceso rápido
      const courtMap = new Map<number, Court>();
      courts.forEach((court) => courtMap.set(court.id, court));

      const sportMap = new Map<number, Sport>();
      sports.forEach((sport) => sportMap.set(sport.id, sport));

      // Transformar reservas a Bookings
      const transformedBookings = reservations
        .map((reservation: any) => {
          const court = courtMap.get(reservation.courtId);
          const sport = court ? sportMap.get(court.sportId) : undefined;

          if (!court || !sport) {
            return null;
          }

          const booking: Booking = {
            id: reservation.id.toString(),
            courtId: reservation.courtId,
            courtName: court.name,
            sport: sport.name as any,
            status: mapReservationStatus(reservation.status),
            date: reservation.date,
            time: formatTimeRange(reservation.startTime, reservation.endTime),
            price: reservation.pricePerHour,
            needsRival: reservation.needsOpponent === YesNo.YES,
            userName: `${user.firstName} ${user.lastName || ""}`.trim(),
            userEmail: user.email,
            userPhone: user.phone || undefined,
            rating: undefined,
            totalBookings: undefined,
          };
          return booking;
        })
        .filter((b: any) => b !== null) as Booking[];

      setBookings(transformedBookings);
    } catch (err) {
      console.error("Error loading player bookings:", err);
      setError(err instanceof Error ? err.message : "Error al cargar reservas");
    } finally {
      setLoading(false);
    }
  };

  /**
   * Cancela una reserva
   */
  const cancelBooking = async (id: string) => {
    try {
      await reservationsRepo.updateStatus(
        parseInt(id),
        ReservationStatus.CANCELLED,
      );
      await loadBookings();
    } catch (err) {
      console.error("Error canceling booking:", err);
      throw err;
    }
  };

  useEffect(() => {
    if (user?.id) {
      loadBookings();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]); // Recargar cuando cambie el usuario

  return {
    bookings,
    loading,
    error,
    refresh: loadBookings,
    cancelBooking,
  };
}
