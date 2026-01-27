/**
 * Booking Entity Types
 * Tipos para reservas y eventos del calendario
 */

import { ReservationStatus } from "../enums";

export interface BookingEvent {
  id: number;
  courtId: number;
  courtName: string;
  sport: string;
  date: string; // ISO date string (YYYY-MM-DD)
  startTime: string; // HH:MM format
  endTime: string; // HH:MM format
  userName: string;
  userPhone: string;
  status: ReservationStatus;
  price: number;
  needsRival: boolean;
}

export interface Court {
  id: number;
  name: string;
  sport: string;
}

export interface CalendarStats {
  total: number;
  confirmed: number;
  pending: number;
}

export type CalendarViewMode = "day" | "month";
