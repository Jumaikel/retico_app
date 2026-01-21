/**
 * Types for Player Reservations Module
 */

export type ReservationStatus =
  | "confirmed"
  | "pending"
  | "completed"
  | "cancelled";

export type ReservationTab = "upcoming" | "history";

export type SportName =
  | "Fútbol"
  | "Baloncesto"
  | "Tenis"
  | "Vóleibol"
  | "Pádel";

export interface PlayerReservationListItem {
  id: string;
  courtName: string;
  courtId?: string;
  sportName: SportName;
  dateISO: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  totalPaidCents: number; // in CRC cents
  status: ReservationStatus;
  needsRival?: boolean;
  interestedTeamsCount?: number;
}

export interface PlayerReservationDetail extends PlayerReservationListItem {
  courtLocationText?: string;
  courtImageUrl?: string;
  bookingCode?: string;
  cancellationPolicy?: {
    freeCancelHours: number;
    lateCancelFeePercent: number;
  };
  contactTarget?: {
    phone?: string;
    whatsapp?: string;
    chatId?: string;
  };
}

export interface ReservationFilters {
  sportId?: number;
  sportName?: string;
  date?: string;
  startTime?: string;
  zone?: string;
  maxPricePerHour?: number;
  needsOpponent?: boolean;
  missingPlayers?: number;
}

export interface StatusFilters {
  statuses?: ReservationStatus[];
}

export interface BookingSummary {
  courtName: string;
  courtLocation: string;
  sportName: string;
  date: string;
  startTime: string;
  endTime: string;
  pricePerHour: number;
  totalPrice: number;
  needsOpponent: boolean;
}

export interface CourtsAvailabilityListItem {
  id: string;
  name: string;
  sportName: string;
  location: string;
  pricePerHour: number;
  imageUrl?: string;
  rating?: number;
  availableSlots: {
    start: string;
    end: string;
  }[];
}

export interface Sport {
  id: number;
  name: string;
}
