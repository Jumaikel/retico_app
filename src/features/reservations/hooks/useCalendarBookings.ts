/**
 * useCalendarBookings Hook
 * Hook para gestionar las reservas del calendario del administrador
 * Carga las reservas de las canchas del usuario logueado y las transforma al formato BookingEvent
 */

import { useState, useEffect } from "react";
import { ReservationsRepositoryImpl } from "@/datasources/repositories/reservations.repository.impl";
import { CourtsRepositoryImpl } from "@/datasources/repositories/courts.repository.impl";
import { UsersRepositoryImpl } from "@/datasources/repositories/users.repository.impl";
import type { Court } from "@/types/entities/court.entity";
import type { User } from "@/types/entities/user.entity";
import type { BookingEvent } from "@/types/entities/booking";
import { useAuthStore } from "@/store/authStore";

const reservationsRepo = new ReservationsRepositoryImpl();
const courtsRepo = new CourtsRepositoryImpl();
const usersRepo = new UsersRepositoryImpl();

/**
 * Mapea el estado de reserva al formato del calendario
 */
function mapReservationStatus(
  status: string | null | undefined,
): "confirmed" | "pending" | "cancelled" | "completed" | "no-show" | "rejected" {
  switch (status) {
    case "ACEPTADA":
    case "PAGADA":
      return "confirmed";
    case "PENDIENTE":
      return "pending";
    case "CANCELADA":
      return "cancelled";
    case "RECHAZADA":
      return "rejected";
    case "NO_PRESENTE":
      return "no-show";
    default:
      return "pending";
  }
}

interface UseCalendarBookingsResult {
  bookings: BookingEvent[];
  courts: { id: number; name: string; sport: string }[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useCalendarBookings(): UseCalendarBookingsResult {
  const [bookings, setBookings] = useState<BookingEvent[]>([]);
  const [courts, setCourts] = useState<
    { id: number; name: string; sport: string }[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const user = useAuthStore((state) => state.user);

  /**
   * Carga todos los datos necesarios y transforma las reservas
   */
  const loadCalendarData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Verificar que hay usuario logueado
      if (!user?.id) {
        setError("No hay usuario autenticado");
        setBookings([]);
        setCourts([]);
        return;
      }

      // Obtener solo las canchas del administrador logueado
      const adminCourts = await courtsRepo.getByAdminId(user.id);

      if (adminCourts.length === 0) {
        setBookings([]);
        setCourts([]);
        return;
      }

      // Mapear canchas para el selector
      const courtsForSelector = adminCourts.map((court) => ({
        id: court.id,
        name: court.name,
        sport: "Deporte", // TODO: Obtener el nombre del deporte desde la tabla sports
      }));
      setCourts(courtsForSelector);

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

      // Obtener IDs únicos de los bookers
      const bookerIds = [...new Set(reservations.map((r) => r.bookerId))];

      // Cargar usuarios
      const users = await Promise.all(
        bookerIds.map((id) => usersRepo.getById(id)),
      );

      // Crear mapas para acceso rápido
      const courtMap = new Map<number, Court>();
      adminCourts.forEach((court) => courtMap.set(court.id, court));

      const userMap = new Map<number, User>();
      users.forEach((user) => userMap.set(user.id, user));

      // Transformar reservas a BookingEvents
      const transformedBookings = reservations
        .map((reservation) => {
          const court = courtMap.get(reservation.courtId);
          const booker = userMap.get(reservation.bookerId);

          if (!court || !booker) {
            return null;
          }

          const bookingEvent: BookingEvent = {
            id: reservation.id,
            courtId: reservation.courtId,
            courtName: court.name,
            sport: "Deporte", // TODO: Obtener el nombre del deporte
            date: reservation.date, // formato YYYY-MM-DD
            startTime: reservation.startTime.substring(0, 5), // HH:mm
            endTime: reservation.endTime.substring(0, 5), // HH:mm
            userName: `${booker.firstName} ${booker.lastName || ""}`.trim(),
            userPhone: booker.phone
              ? `${booker.countryCode || ""} ${booker.phone}`
              : "Sin teléfono",
            status: mapReservationStatus(reservation.status),
            price: reservation.pricePerHour,
            needsRival: reservation.needsOpponent === "SI",
          };
          return bookingEvent;
        })
        .filter((b): b is BookingEvent => b !== null);

      setBookings(transformedBookings);
    } catch (err) {
      console.error("Error loading calendar data:", err);
      setError(
        err instanceof Error ? err.message : "Error al cargar calendario",
      );
      setBookings([]);
      setCourts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.id) {
      loadCalendarData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  return {
    bookings,
    courts,
    loading,
    error,
    refresh: loadCalendarData,
  };
}
