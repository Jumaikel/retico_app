/**
 * Zod Schemas for Reservations Module
 * Validates Supabase responses and payloads
 */

import { z } from "zod";
import type { Reservation } from "@/types/entities/reservation.entity";

// ============================================================================
// Enums
// ============================================================================

export const ReservationStatusSchema = z.enum([
  "PENDIENTE",
  "ACEPTADA",
  "RECHAZADA",
  "CANCELADA",
  "PAGADA",
]);

export const YesNoSchema = z.enum(["SI", "NO"]);

// ============================================================================
// Base Reservation Entity Schema (for validation only, coerced to entity type)
// ============================================================================

export const ReservationSchema = z.object({
  id: z.number(),
  date: z.string(), // YYYY-MM-DD
  startTime: z.string(), // HH:MM:SS
  endTime: z.string(), // HH:MM:SS
  status: ReservationStatusSchema.nullable().optional(),
  createdAt: z.string().nullable().optional(),
  pricePerHour: z.number(),
  payment: z.number().nullable().optional(),
  needsOpponent: YesNoSchema,
  comment: z.string().nullable().optional(),
  bookerId: z.number(),
  courtId: z.number(),
  challengeId: z.number().nullable().optional(),
});

export const ReservationListSchema = z.array(ReservationSchema);

/**
 * Helper function to validate and return as Reservation type
 */
export function validateReservation(data: unknown): Reservation {
  return ReservationSchema.parse(data) as unknown as Reservation;
}

export function validateReservationList(data: unknown): Reservation[] {
  return ReservationListSchema.parse(data) as unknown as Reservation[];
}

// ============================================================================
// Court Schema (for joins)
// ============================================================================

export const CourtSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().nullable(),
  address: z.string(),
  latitude: z.number(),
  longitude: z.number(),
  pricePerHour: z.number(),
  active: YesNoSchema.nullable(),
  reputation: z.number().nullable(),
  countryCode: z.string(),
  phone: z.string(),
  status: z.string().nullable(),
  visibleOnMap: YesNoSchema.nullable(),
  blockReservations: YesNoSchema.nullable(),
  likesCount: z.number().nullable(),
  sportId: z.number(),
  adminId: z.number().nullable(),
});

// ============================================================================
// Sport Schema (for joins)
// ============================================================================

export const SportSchema = z.object({
  id: z.number(),
  name: z.string(),
});

// ============================================================================
// View Models (for UI display)
// ============================================================================

export const PlayerReservationViewModelSchema = z.object({
  id: z.number(),
  courtName: z.string(),
  courtId: z.number(),
  sportName: z.string(),
  sportId: z.number(),
  dateISO: z.string(), // YYYY-MM-DD
  startTime: z.string(), // HH:MM
  endTime: z.string(), // HH:MM
  totalPaidCents: z.number(),
  status: z.enum(["confirmed", "pending", "completed", "cancelled"]),
  needsRival: z.boolean(),
  interestedTeamsCount: z.number().optional(),
  courtAddress: z.string().optional(),
  courtPhone: z.string().optional(),
});

export const PlayerReservationDetailViewModelSchema =
  PlayerReservationViewModelSchema.extend({
    courtLocationText: z.string().optional(),
    courtImageUrl: z.string().optional(),
    bookingCode: z.string().optional(),
    cancellationPolicy: z
      .object({
        freeCancelHours: z.number(),
        lateCancelFeePercent: z.number(),
      })
      .optional(),
    contactTarget: z
      .object({
        phone: z.string().optional(),
        whatsapp: z.string().optional(),
        chatId: z.string().optional(),
      })
      .optional(),
    comment: z.string().nullable(),
    createdAt: z.string().nullable(),
  });

// ============================================================================
// Create Reservation Payload
// ============================================================================

export const CreateReservationPayloadSchema = z.object({
  court_id: z.number().positive("Cancha requerida"),
  player_id: z.number().positive("Jugador requerido"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha debe ser YYYY-MM-DD"),
  start_time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/, "Hora inválida"),
  end_time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/, "Hora inválida"),
  status: z
    .enum(["PENDIENTE", "ACEPTADA", "RECHAZADA", "CANCELADA", "PAGADA"])
    .default("PENDIENTE"),
  needs_opponent: z.boolean().default(false),
  missing_players_count: z.number().min(0).max(10).default(0),
  opponent_comment: z.string().max(200).optional(),
});

// ============================================================================
// Filters
// ============================================================================

export const ReservationFiltersSchema = z.object({
  sportId: z.number().optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  statuses: z
    .array(z.enum(["confirmed", "pending", "completed", "cancelled"]))
    .optional(),
  needsOpponent: z.boolean().optional(),
});

// ============================================================================
// Type exports
// ============================================================================

export type ReservationEntity = z.infer<typeof ReservationSchema>;
export type CourtEntity = z.infer<typeof CourtSchema>;
export type SportEntity = z.infer<typeof SportSchema>;
export type PlayerReservationViewModel = z.infer<
  typeof PlayerReservationViewModelSchema
>;
export type PlayerReservationDetailViewModel = z.infer<
  typeof PlayerReservationDetailViewModelSchema
>;
export type CreateReservationPayload = z.infer<
  typeof CreateReservationPayloadSchema
>;
export type ReservationFilters = z.infer<typeof ReservationFiltersSchema>;
