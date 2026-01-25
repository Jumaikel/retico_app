/**
 * Reservations Feature Types
 * Tipos para el módulo de reservas/bookings
 */

export type BookingStatus =
  | "pending"
  | "accepted"
  | "rejected"
  | "completed"
  | "cancelled";

export type BookingSport = "Fútbol" | "Baloncesto" | "Tenis";

export type Booking = {
  id: string;
  courtId?: number;
  courtName: string;
  sport: BookingSport;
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
