/**
 * useBookingDetail Hook
 * Hook para obtener los detalles de una reserva por ID
 */

import { useMemo } from "react";
import { Booking } from "../types";

// Mock bookings - En producción vendría del store o backend
const mockBookings: Booking[] = [
  {
    id: "1",
    courtName: "Cancha Principal - Fútbol 11",
    sport: "Fútbol",
    status: "pending",
    date: "2026-01-25T00:00:00Z",
    time: "10:00 - 12:00",
    price: 25000,
    needsRival: true,
    userName: "Carlos Ramírez",
    userEmail: "carlos@example.com",
    userPhone: "8888-8888",
    rating: 4.5,
    totalBookings: 12,
    location: "San José, Sabana",
  },
  {
    id: "2",
    courtName: "Cancha de Baloncesto",
    sport: "Baloncesto",
    status: "accepted",
    date: "2026-01-26T00:00:00Z",
    time: "14:00 - 16:00",
    price: 20000,
    userName: "María González",
    userEmail: "maria@example.com",
    userPhone: "7777-7777",
    rating: 5.0,
    totalBookings: 25,
    location: "Heredia, Centro",
  },
  {
    id: "3",
    courtName: "Cancha de Tenis ***REMOVED***1",
    sport: "Tenis",
    status: "completed",
    date: "2026-01-20T00:00:00Z",
    time: "08:00 - 09:30",
    price: 15000,
    userName: "José Pérez",
    userEmail: "jose@example.com",
    userPhone: "6666-6666",
    rating: 4.8,
    totalBookings: 8,
    location: "Alajuela, Centro",
  },
];

export function useBookingDetail(
  reservationId?: string,
  sourceBookings: Booking[] = mockBookings,
) {
  const booking = useMemo(() => {
    if (!reservationId) return undefined;
    return sourceBookings.find((b) => b.id === reservationId);
  }, [reservationId, sourceBookings]);

  return {
    booking,
    loading: false,
    notFound: Boolean(reservationId && !booking),
  };
}
