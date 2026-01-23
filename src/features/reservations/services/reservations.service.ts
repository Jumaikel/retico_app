/**
 * Reservations Service
 * Conecta con Supabase datasource y transforma datos para la UI
 */

import { ReservationsDatasource } from "@/datasources/supabase/reservations.datasource";
import { CourtsDatasource } from "@/datasources/supabase/courts.datasource";
import { SportsDatasource } from "@/datasources/supabase/sports.datasource";
import type { Reservation } from "@/types/entities/reservation.entity";
import type { Court } from "@/types/entities/court.entity";
import type { Sport } from "@/types/entities/sport.entity";
import { YesNo } from "@/types/enums/UserRole";
import {
  validateReservationList,
  validateReservation,
  CreateReservationPayloadSchema,
  type PlayerReservationViewModel,
  type PlayerReservationDetailViewModel,
  type CreateReservationPayload,
} from "../schemas/reservation.schema";
import { ReservationStatus } from "@/types/enums/ReservationStatus";

// ============================================================================
// Helpers
// ============================================================================

/**
 * Maps backend status to UI status
 */
function mapBackendStatusToUI(
  status: string | null | undefined,
): "confirmed" | "pending" | "completed" | "cancelled" {
  switch (status) {
    case "ACEPTADA":
    case "PAGADA":
      return "confirmed";
    case "PENDIENTE":
      return "pending";
    case "CANCELADA":
      return "cancelled";
    case "RECHAZADA":
      return "cancelled";
    default:
      return "pending";
  }
}

/**
 * Maps UI status to backend status
 */
function mapUIStatusToBackend(
  status: "confirmed" | "pending" | "completed" | "cancelled",
): ReservationStatus {
  switch (status) {
    case "confirmed":
      return ReservationStatus.ACCEPTED;
    case "pending":
      return ReservationStatus.PENDING;
    case "cancelled":
      return ReservationStatus.CANCELLED;
    case "completed":
      return ReservationStatus.PAID;
    default:
      return ReservationStatus.PENDING;
  }
}

/**
 * Check if reservation is completed based on date
 */
function isReservationCompleted(
  dateISO: string,
  status: string | null | undefined,
): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const reservationDate = new Date(dateISO);
  reservationDate.setHours(0, 0, 0, 0);

  return (
    reservationDate < today && status !== "CANCELADA" && status !== "RECHAZADA"
  );
}

/**
 * Format time string (remove seconds if present)
 */
function formatTime(time: string): string {
  return time.slice(0, 5);
}

/**
 * Generate booking code from reservation
 */
function generateBookingCode(reservation: Reservation): string {
  return `RTC-${reservation.id.toString().padStart(6, "0")}`;
}

// ============================================================================
// Cache for courts and sports
// ============================================================================

let courtsCache: Map<number, Court> | null = null;
let sportsCache: Map<number, Sport> | null = null;

async function getCourtsCache(): Promise<Map<number, Court>> {
  if (!courtsCache) {
    const courts = await CourtsDatasource.getAll();
    courtsCache = new Map(courts.map((c) => [c.id, c]));
  }
  return courtsCache;
}

async function getSportsCache(): Promise<Map<number, Sport>> {
  if (!sportsCache) {
    const sports = await SportsDatasource.getAll();
    sportsCache = new Map(sports.map((s) => [s.id, s]));
  }
  return sportsCache;
}

/**
 * Invalidate caches (useful after updates)
 */
export function invalidateCaches(): void {
  courtsCache = null;
  sportsCache = null;
}

// ============================================================================
// Transform functions
// ============================================================================

async function transformToViewModel(
  reservation: Reservation,
): Promise<PlayerReservationViewModel> {
  const courts = await getCourtsCache();
  const sports = await getSportsCache();

  const court = courts.get(reservation.courtId);
  const sport = court ? sports.get(court.sportId) : null;

  const isCompleted = isReservationCompleted(
    reservation.date,
    reservation.status,
  );
  const uiStatus = isCompleted
    ? "completed"
    : mapBackendStatusToUI(reservation.status);

  return {
    id: reservation.id,
    courtName: court?.name ?? "Cancha desconocida",
    courtId: reservation.courtId,
    sportName: sport?.name ?? "Deporte",
    sportId: court?.sportId ?? 0,
    dateISO: reservation.date,
    startTime: formatTime(reservation.startTime),
    endTime: formatTime(reservation.endTime),
    totalPaidCents: (reservation.payment ?? reservation.pricePerHour) * 100,
    status: uiStatus,
    needsRival: reservation.needsOpponent === "SI",
    courtAddress: court?.address,
    courtPhone: court?.phone,
  };
}

async function transformToDetailViewModel(
  reservation: Reservation,
): Promise<PlayerReservationDetailViewModel> {
  const baseViewModel = await transformToViewModel(reservation);

  const courts = await getCourtsCache();
  const court = courts.get(reservation.courtId);

  return {
    ...baseViewModel,
    courtLocationText: court?.address,
    bookingCode: generateBookingCode(reservation),
    cancellationPolicy: {
      freeCancelHours: 24,
      lateCancelFeePercent: 50,
    },
    contactTarget: court
      ? {
          phone: court.phone,
          whatsapp: court.phone,
        }
      : undefined,
    comment: reservation.comment ?? null,
    createdAt: reservation.createdAt ?? null,
  };
}

// ============================================================================
// Service Methods
// ============================================================================

export const ReservationsService = {
  /**
   * Get all reservations for a player (booker)
   */
  async getMyReservations(
    bookerId: number,
  ): Promise<PlayerReservationViewModel[]> {
    const reservations = await ReservationsDatasource.getByBookerId(bookerId);

    // Validate with Zod and coerce to entity type
    const validatedData = validateReservationList(reservations);

    // Transform to view models
    const viewModels = await Promise.all(
      validatedData.map(transformToViewModel),
    );

    return viewModels;
  },

  /**
   * Get reservation detail by ID
   */
  async getReservationById(
    id: number,
  ): Promise<PlayerReservationDetailViewModel | null> {
    try {
      const reservation = await ReservationsDatasource.getById(id);

      // Validate with Zod and coerce to entity type
      const validatedData = validateReservation(reservation);

      return transformToDetailViewModel(validatedData);
    } catch (error) {
      console.error("Error fetching reservation:", error);
      return null;
    }
  },

  /**
   * Create a new reservation
   */
  async createReservation(
    payload: CreateReservationPayload,
  ): Promise<PlayerReservationViewModel> {
    // Validate payload
    const validatedPayload = CreateReservationPayloadSchema.parse(payload);

    // Get court price
    const court = await CourtsDatasource.getById(validatedPayload.court_id);

    // Ensure time format includes seconds
    const startTime =
      validatedPayload.start_time.length === 5
        ? `${validatedPayload.start_time}:00`
        : validatedPayload.start_time;
    const endTime =
      validatedPayload.end_time.length === 5
        ? `${validatedPayload.end_time}:00`
        : validatedPayload.end_time;

    const reservation = await ReservationsDatasource.create({
      date: validatedPayload.date,
      startTime,
      endTime,
      status: ReservationStatus.PENDING,
      createdAt: new Date().toISOString(),
      pricePerHour: court.pricePerHour,
      payment: null,
      needsOpponent: validatedPayload.needs_opponent ? YesNo.YES : YesNo.NO,
      comment: validatedPayload.opponent_comment || null,
      bookerId: validatedPayload.player_id,
      courtId: validatedPayload.court_id,
      challengeId: null,
    });

    return transformToViewModel(reservation);
  },

  /**
   * Cancel a reservation
   */
  async cancelReservation(id: number): Promise<boolean> {
    try {
      await ReservationsDatasource.updateStatus(
        id,
        ReservationStatus.CANCELLED,
      );
      return true;
    } catch (error) {
      console.error("Error cancelling reservation:", error);
      return false;
    }
  },

  /**
   * Get reservations that need opponent
   */
  async getReservationsNeedingOpponent(): Promise<
    PlayerReservationViewModel[]
  > {
    const reservations = await ReservationsDatasource.getNeedingOpponent();

    const validatedData = validateReservationList(reservations);

    const viewModels = await Promise.all(
      validatedData.map(transformToViewModel),
    );

    return viewModels;
  },

  /**
   * Get available sports
   */
  async getSports(): Promise<Sport[]> {
    return SportsDatasource.getAll();
  },

  /**
   * Get available courts for a date and sport
   */
  async getAvailableCourts(
    sportId: number,
    date: string,
  ): Promise<
    {
      court: Court;
      availableSlots: { start: string; end: string }[];
    }[]
  > {
    // Get all courts for the sport
    const courts = await CourtsDatasource.getBySportId(sportId);

    // Get reservations for the date
    const results = await Promise.all(
      courts.map(async (court) => {
        const reservations = await ReservationsDatasource.getByDate(
          date,
          court.id,
        );

        // Generate available slots (simplified - assumes 7am to 10pm operation)
        const allSlots = [];
        for (let hour = 7; hour < 22; hour++) {
          allSlots.push({
            start: `${hour.toString().padStart(2, "0")}:00`,
            end: `${(hour + 1).toString().padStart(2, "0")}:00`,
          });
        }

        // Filter out reserved slots
        const bookedTimes = new Set(
          reservations
            .filter((r) => r.status !== "CANCELADA" && r.status !== "RECHAZADA")
            .map((r) => formatTime(r.startTime)),
        );

        const availableSlots = allSlots.filter(
          (slot) => !bookedTimes.has(slot.start),
        );

        return {
          court,
          availableSlots,
        };
      }),
    );

    // Filter courts with available slots
    return results.filter((r) => r.availableSlots.length > 0);
  },
};

export default ReservationsService;




