/**
 * Proposal Schemas
 * Zod validation schemas for proposals/challenges
 */

import { z } from "zod";
import { ChallengeStatus } from "@/types/enums/ChallengeStatus";
import { MatchStatus } from "@/types/enums/ProposalStatus";

// ============================================
// Status Enums as Zod
// ============================================

export const ChallengeStatusSchema = z.nativeEnum(ChallengeStatus);
export const ApplicationStatusSchema = z.nativeEnum(MatchStatus);

// ============================================
// Create Proposal Schema
// ============================================

export const CreateProposalSchema = z
  .object({
    // Challenge data
    maxPlayers: z
      .number()
      .min(1, "Debe haber al menos 1 jugador")
      .max(20, "Máximo 20 jugadores"),
    expiresAt: z.string().datetime("Fecha de expiración inválida"),
    message: z.string().max(500, "Máximo 500 caracteres").optional(),

    // Reservation data
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Formato: YYYY-MM-DD"),
    startTime: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/, "Formato: HH:mm"),
    endTime: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/, "Formato: HH:mm"),
    courtId: z.number().positive("Seleccione una cancha"),
    pricePerHour: z.number().min(0, "Precio inválido"),
  })
  .refine(
    (data) => {
      // Validate startTime < endTime
      return data.startTime < data.endTime;
    },
    {
      message: "La hora de fin debe ser posterior a la hora de inicio",
      path: ["endTime"],
    },
  )
  .refine(
    (data) => {
      // Validate expiresAt is before the reservation date
      const expiresDate = new Date(data.expiresAt);
      const reservationDate = new Date(`${data.date}T${data.startTime}`);
      return expiresDate < reservationDate;
    },
    {
      message: "La fecha de expiración debe ser antes del partido",
      path: ["expiresAt"],
    },
  );

export type CreateProposalInput = z.infer<typeof CreateProposalSchema>;

// ============================================
// Apply to Proposal Schema
// ============================================

export const ApplyToProposalSchema = z.object({
  challengeId: z.number().positive("ID de reto inválido"),
  userId: z.number().positive("ID de usuario inválido"),
});

export type ApplyToProposalInput = z.infer<typeof ApplyToProposalSchema>;

// ============================================
// Update Application Status Schema
// ============================================

export const UpdateApplicationStatusSchema = z.object({
  applicationId: z.number().positive("ID de postulación inválido"),
  status: ApplicationStatusSchema,
});

export type UpdateApplicationStatusInput = z.infer<
  typeof UpdateApplicationStatusSchema
>;

// ============================================
// Update Challenge Status Schema
// ============================================

export const UpdateChallengeStatusSchema = z.object({
  challengeId: z.number().positive("ID de reto inválido"),
  status: ChallengeStatusSchema,
});

export type UpdateChallengeStatusInput = z.infer<
  typeof UpdateChallengeStatusSchema
>;

// ============================================
// Filters Schema
// ============================================

export const ProposalFiltersSchema = z.object({
  status: z
    .enum(["all", "open", "my_proposals", "applied"] as const)
    .default("all"),
  sportId: z.number().nullable().optional(),
});

export type ProposalFilters = z.infer<typeof ProposalFiltersSchema>;
