/**
 * Reservations Feature Types
 * Tipos para el módulo de reservas/bookings
 */

import { ReservationStatus } from "@/types/enums/ReservationStatus";

export type BookingStatus = ReservationStatus;

export type BookingSport = string; // Ahora es dinámico

export type Booking = {
  id: string;
  courtId?: number;
  courtName: string;
  sport: string; // Cambiado a string para soportar cualquier deporte
  status: BookingStatus;
  date: string;
  time: string;
  price: number;
  needsRival?: boolean;
  userName?: string;
  location?: string;
  userEmail?: string;
  userPhone?: string;
  rating?: number;
  totalBookings?: number;
};

export type BookingStatusConfig = {
  label: string;
  color: string;
};
