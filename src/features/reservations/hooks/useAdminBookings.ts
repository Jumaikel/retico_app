/**
 * useAdminBookings Hook
 * Hook para gestionar las reservas del administrador
 * Carga las reservas de las canchas del usuario logueado y las transforma al formato Booking
 */

import { useState, useEffect } from "react";
import { ReservationsRepositoryImpl } from "@/datasources/repositories/reservations.repository.impl";
import { CourtsRepositoryImpl } from "@/datasources/repositories/courts.repository.impl";
import { UsersRepositoryImpl } from "@/datasources/repositories/users.repository.impl";
import { SportsRepositoryImpl } from "@/datasources/repositories/sports.repository.impl";
import type { Court } from "@/types/entities/court.entity";
import type { User } from "@/types/entities/user.entity";
import type { Sport } from "@/types/entities/sport.entity";
import { Booking, BookingStatus } from "../types";
import { ReservationStatus } from "@/types/enums/ReservationStatus";
import { YesNo } from "@/types/enums/UserRole";
import { useAuthStore } from "@/store/authStore";

const reservationsRepo = new ReservationsRepositoryImpl();
const courtsRepo = new CourtsRepositoryImpl();
const usersRepo = new UsersRepositoryImpl();
const sportsRepo = new SportsRepositoryImpl();

/**
 * Mapea el estado de reserva de la DB al estado de Booking
 */
function mapReservationStatus(
  status: ReservationStatus | null | undefined,
): BookingStatus {
  switch (status) {
    case ReservationStatus.PENDING:
      return "pending";
    case ReservationStatus.ACCEPTED:
      return "accepted";
    case ReservationStatus.REJECTED:
      return "rejected";
    case ReservationStatus.CANCELLED:
      return "cancelled";
    case ReservationStatus.NO_SHOW:
      return "no-show";
    case ReservationStatus.PAID:
      return "completed";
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

interface UseAdminBookingsResult {
  bookings: Booking[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  acceptBooking: (id: string) => Promise<void>;
  rejectBooking: (id: string) => Promise<void>;
}

export function useAdminBookings(): UseAdminBookingsResult {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const user = useAuthStore((state) => state.user);

  /**
   * Carga todos los datos necesarios y transforma las reservas
   * Solo carga reservas de las canchas que pertenecen al usuario logueado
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

      // Obtener solo las canchas del administrador logueado
      const adminCourts = await courtsRepo.getByAdminId(user.id);

      if (adminCourts.length === 0) {
        setBookings([]);
        return;
      }

      // Obtener IDs de las canchas del admin
      const courtIds = adminCourts.map((court) => court.id);

      // Cargar reservas solo de esas canchas
      const allReservationsPromises = courtIds.map((courtId) =>
        reservationsRepo.getByCourtId(courtId),
      );
      const reservationsArrays = await Promise.all(allReservationsPromises);
      const reservations = reservationsArrays.flat();

      if (reservations.length === 0) {
        setBookings([]);
        return;
      }

      // Obtener IDs únicos de los bookers (usuarios que hicieron las reservas)
      const bookerIds = [...new Set(reservations.map((r) => r.bookerId))];

      // Cargar usuarios y deportes en paralelo
      const [users, sports] = await Promise.all([
        Promise.all(bookerIds.map((id) => usersRepo.getById(id))),
        sportsRepo.getAll(),
      ]);

      // Crear mapas para acceso rápido
      const courtMap = new Map<number, Court>();
      adminCourts.forEach((court) => courtMap.set(court.id, court));

      const userMap = new Map<number, User>();
      users.forEach((user) => userMap.set(user.id, user));

      const sportMap = new Map<number, Sport>();
      sports.forEach((sport) => sportMap.set(sport.id, sport));

      // Transformar reservas a Bookings
      const transformedBookings = reservations
        .map((reservation) => {
          const court = courtMap.get(reservation.courtId);
          const user = userMap.get(reservation.bookerId);
          const sport = court ? sportMap.get(court.sportId) : undefined;

          if (!court || !user || !sport) {
            return null;
          }

          const booking: Booking = {
            id: reservation.id.toString(),
            courtId: reservation.courtId,
            courtName: court.name,
            sport: sport.name as any, // Se castea porque puede haber más deportes en DB
            status: mapReservationStatus(reservation.status),
            date: reservation.date,
            time: formatTimeRange(reservation.startTime, reservation.endTime),
            price: reservation.pricePerHour,
            needsRival: reservation.needsOpponent === YesNo.YES,
            userName: `${user.firstName} ${user.lastName || ""}`.trim(),
            userEmail: user.email,
            userPhone: user.phone || undefined,
            // Estos campos podrían venir de otras tablas
            rating: undefined,
            totalBookings: undefined,
          };
          return booking;
        })
        .filter((b) => b !== null) as Booking[];

      setBookings(transformedBookings);
    } catch (err) {
      console.error("Error loading bookings:", err);
      setError(err instanceof Error ? err.message : "Error al cargar reservas");
    } finally {
      setLoading(false);
    }
  };

  /**
   * Acepta una reserva
   */
  const acceptBooking = async (id: string) => {
    try {
      await reservationsRepo.updateStatus(
        parseInt(id),
        ReservationStatus.ACCEPTED,
      );
      await loadBookings();
    } catch (err) {
      console.error("Error accepting booking:", err);
      throw err;
    }
  };

  /**
   * Rechaza una reserva
   */
  const rejectBooking = async (id: string) => {
    try {
      await reservationsRepo.updateStatus(
        parseInt(id),
        ReservationStatus.REJECTED,
      );
      await loadBookings();
    } catch (err) {
      console.error("Error rejecting booking:", err);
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
    acceptBooking,
    rejectBooking,
  };
}
