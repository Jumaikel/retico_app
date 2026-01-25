/**
 * Shared Business Rules for Retos & Postulaciones
 *
 * Reglas de negocio centralizadas
 */

import { ChallengeStatus } from "@/types/enums/ChallengeStatus";
import { MatchStatus } from "@/types/enums/ProposalStatus";
import type { Challenge } from "@/types/entities/challenge.entity";
import type { MatchApplication } from "@/types/entities/match_application.entity";

import { isChallengeExpired } from "./mappers";

// ============================================
// Expiration Rules
// ============================================

/**
 * Check if challenge is expiring soon (within X hours)
 */
export function isExpiringSoon(
  expiresAt: string,
  hoursThreshold = 24,
): boolean {
  const expiresDate = new Date(expiresAt);
  const now = new Date();
  const hoursLeft = (expiresDate.getTime() - now.getTime()) / (1000 * 60 * 60);
  return hoursLeft > 0 && hoursLeft <= hoursThreshold;
}

/**
 * Calculate default expiration (48h before match)
 */
export function calculateDefaultExpiration(
  matchDate: string,
  matchTime: string,
): string {
  const matchDateTime = new Date(`${matchDate}T${matchTime}`);
  const expirationDate = new Date(
    matchDateTime.getTime() - 48 * 60 * 60 * 1000,
  );

  // If expiration would be in the past, set to 2 hours from now minimum
  const now = new Date();
  const minExpiration = new Date(now.getTime() + 2 * 60 * 60 * 1000);

  return expirationDate > minExpiration
    ? expirationDate.toISOString()
    : minExpiration.toISOString();
}

// ============================================
// Status Transition Rules
// ============================================

/**
 * Check if challenge can accept new applications
 */
export function canAcceptApplications(challenge: Challenge): boolean {
  if (!challenge.status) return false;

  // Must be OPEN and not expired
  if (challenge.status !== ChallengeStatus.OPEN) return false;
  if (isChallengeExpired(challenge.expiresAt)) return false;

  return true;
}

/**
 * Check if challenge should transition to FULL
 */
export function shouldTransitionToFull(
  maxPlayers: number,
  confirmedCount: number,
): boolean {
  return confirmedCount >= maxPlayers;
}

/**
 * Get the appropriate status after accepting an application
 */
export function getStatusAfterAccept(
  maxPlayers: number,
  currentConfirmedCount: number,
): ChallengeStatus {
  const newConfirmedCount = currentConfirmedCount + 1;
  if (newConfirmedCount >= maxPlayers) {
    return ChallengeStatus.FULL;
  }
  return ChallengeStatus.OPEN;
}

/**
 * Check if a status transition is valid
 */
export function isValidStatusTransition(
  currentStatus: ChallengeStatus | null,
  newStatus: ChallengeStatus,
): boolean {
  if (!currentStatus) return false;

  const validTransitions: Record<ChallengeStatus, ChallengeStatus[]> = {
    [ChallengeStatus.OPEN]: [
      ChallengeStatus.FULL,
      ChallengeStatus.CONFIRMED,
      ChallengeStatus.CANCELLED,
    ],
    [ChallengeStatus.FULL]: [
      ChallengeStatus.OPEN, // If someone cancels
      ChallengeStatus.CONFIRMED,
      ChallengeStatus.CANCELLED,
    ],
    [ChallengeStatus.CONFIRMED]: [ChallengeStatus.CANCELLED],
    [ChallengeStatus.CANCELLED]: [], // Terminal state
  };

  return validTransitions[currentStatus]?.includes(newStatus) ?? false;
}

// ============================================
// Application Rules
// ============================================

interface CanUserApplyParams {
  challenge: Challenge;
  userId: number;
  organizerId: number;
  existingApplication: MatchApplication | null;
  confirmedCount: number;
  playersCount?: number; // Cantidad de jugadores que quiere llevar
}

/**
 * Check if user can apply to a challenge
 */
export function canUserApply(params: CanUserApplyParams): {
  canApply: boolean;
  reason?: string;
} {
  const {
    challenge,
    userId,
    organizerId,
    existingApplication,
    confirmedCount,
    playersCount = 1,
  } = params;

  // Cannot apply to own challenge
  if (userId === organizerId) {
    return { canApply: false, reason: "No puedes postularte a tu propio reto" };
  }

  // Check if already applied (and not cancelled/rejected)
  if (existingApplication) {
    if (
      existingApplication.status === MatchStatus.PENDING ||
      existingApplication.status === MatchStatus.ACCEPTED
    ) {
      return { canApply: false, reason: "Ya tienes una postulación activa" };
    }
  }

  // Check challenge status
  if (!canAcceptApplications(challenge)) {
    if (isChallengeExpired(challenge.expiresAt)) {
      return { canApply: false, reason: "Este reto ha expirado" };
    }
    if (challenge.status === ChallengeStatus.FULL) {
      return { canApply: false, reason: "Este reto ya está completo" };
    }
    if (challenge.status === ChallengeStatus.CANCELLED) {
      return { canApply: false, reason: "Este reto fue cancelado" };
    }
    if (challenge.status === ChallengeStatus.CONFIRMED) {
      return { canApply: false, reason: "Este reto ya fue confirmado" };
    }
    return { canApply: false, reason: "No se pueden recibir postulaciones" };
  }

  // Validate playersCount against available spots
  const availableSpots = challenge.maxPlayers - confirmedCount;
  if (playersCount > availableSpots) {
    return {
      canApply: false,
      reason: `Solo hay ${availableSpots} cupo${availableSpots !== 1 ? "s" : ""} disponible${availableSpots !== 1 ? "s" : ""}`,
    };
  }

  if (playersCount < 1) {
    return {
      canApply: false,
      reason: "Debes llevar al menos 1 jugador",
    };
  }

  return { canApply: true };
}

interface CanAcceptApplicationParams {
  challenge: Challenge;
  application: MatchApplication;
  confirmedCount: number;
  playersCount?: number;
}

/**
 * Check if an application can be accepted
 */
export function canAcceptApplication(params: CanAcceptApplicationParams): {
  canAccept: boolean;
  reason?: string;
} {
  const { challenge, application, confirmedCount, playersCount = 1 } = params;

  // Application must be pending
  if (application.status !== MatchStatus.PENDING) {
    return { canAccept: false, reason: "Esta postulación no está pendiente" };
  }

  // Challenge must still be accepting
  if (
    challenge.status !== ChallengeStatus.OPEN &&
    challenge.status !== ChallengeStatus.FULL
  ) {
    return {
      canAccept: false,
      reason: "El reto no está aceptando postulaciones",
    };
  }

  // Check if there's room
  const availableSpots = challenge.maxPlayers - confirmedCount;
  if (playersCount > availableSpots) {
    return { canAccept: false, reason: "No hay suficientes cupos disponibles" };
  }

  return { canAccept: true };
}

interface CanUpdateChallengeStatusParams {
  userId: number;
  organizerId: number;
  currentStatus: ChallengeStatus | null;
  newStatus: ChallengeStatus;
}

/**
 * Check if user can update challenge status
 */
export function canUpdateChallengeStatus(
  params: CanUpdateChallengeStatusParams,
): { canUpdate: boolean; reason?: string } {
  const { userId, organizerId, currentStatus, newStatus } = params;

  // Must be organizer
  if (userId !== organizerId) {
    return {
      canUpdate: false,
      reason: "Solo el organizador puede modificar el reto",
    };
  }

  // Check valid transition
  if (!isValidStatusTransition(currentStatus, newStatus)) {
    return { canUpdate: false, reason: "Transición de estado no permitida" };
  }

  return { canUpdate: true };
}
