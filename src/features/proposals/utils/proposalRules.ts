/**
 * Proposal Business Rules
 * Centralized validation and business logic for proposals
 */

import { ChallengeStatus } from "@/types/enums/ChallengeStatus";
import { MatchStatus } from "@/types/enums/ProposalStatus";
import type { Challenge } from "@/types/entities/challenge.entity";
import type { MatchApplication } from "@/types/entities/match_application.entity";

// ============================================
// Expiration Rules
// ============================================

/**
 * Check if a challenge has expired
 */
export function isExpired(expiresAt: string): boolean {
  return new Date(expiresAt) < new Date();
}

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
  if (isExpired(challenge.expiresAt)) return false;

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
  // After accepting, we'll have currentConfirmedCount + 1 confirmed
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
    [ChallengeStatus.CONFIRMED]: [ChallengeStatus.CANCELLED], // Only can cancel after confirmed
    [ChallengeStatus.CANCELLED]: [], // Terminal state
  };

  return validTransitions[currentStatus]?.includes(newStatus) ?? false;
}

// ============================================
// Application Rules
// ============================================

/**
 * Check if user can apply to a challenge
 */
export function canUserApply(params: {
  challenge: Challenge;
  userId: number;
  organizerId: number;
  existingApplication: MatchApplication | null;
  confirmedCount: number;
}): { canApply: boolean; reason?: string } {
  const {
    challenge,
    userId,
    organizerId,
    existingApplication,
    confirmedCount,
  } = params;

  // Cannot apply to own challenge
  if (userId === organizerId) {
    return { canApply: false, reason: "No puedes postularte a tu propio reto" };
  }

  // Check challenge status
  if (!canAcceptApplications(challenge)) {
    if (isExpired(challenge.expiresAt)) {
      return { canApply: false, reason: "Este reto ha expirado" };
    }
    if (challenge.status === ChallengeStatus.CANCELLED) {
      return { canApply: false, reason: "Este reto fue cancelado" };
    }
    if (challenge.status === ChallengeStatus.CONFIRMED) {
      return { canApply: false, reason: "Este reto ya fue confirmado" };
    }
    if (challenge.status === ChallengeStatus.FULL) {
      return { canApply: false, reason: "Este reto ya está completo" };
    }
    return { canApply: false, reason: "No se aceptan postulaciones" };
  }

  // Check if already applied (non-cancelled/rejected)
  if (existingApplication) {
    if (
      existingApplication.status === MatchStatus.PENDING ||
      existingApplication.status === MatchStatus.ACCEPTED
    ) {
      return { canApply: false, reason: "Ya te postulaste a este reto" };
    }
  }

  // Check if challenge is full
  if (confirmedCount >= challenge.maxPlayers) {
    return { canApply: false, reason: "No hay cupos disponibles" };
  }

  return { canApply: true };
}

/**
 * Check if an application can be accepted
 */
export function canAcceptApplication(params: {
  challenge: Challenge;
  application: MatchApplication;
  confirmedCount: number;
}): { canAccept: boolean; reason?: string } {
  const { challenge, application, confirmedCount } = params;

  // Check application status
  if (application.status !== MatchStatus.PENDING) {
    return {
      canAccept: false,
      reason: "Solo se pueden aceptar postulaciones pendientes",
    };
  }

  // Check challenge status
  if (
    challenge.status !== ChallengeStatus.OPEN &&
    challenge.status !== ChallengeStatus.FULL
  ) {
    return { canAccept: false, reason: "El reto no está en estado válido" };
  }

  // Check if expired
  if (isExpired(challenge.expiresAt)) {
    return { canAccept: false, reason: "Este reto ha expirado" };
  }

  // Check cupos
  if (confirmedCount >= challenge.maxPlayers) {
    return {
      canAccept: false,
      reason: "No hay cupos disponibles para aceptar más jugadores",
    };
  }

  return { canAccept: true };
}

/**
 * Check if user can manage applications (is organizer)
 */
export function canManageApplications(
  userId: number,
  organizerId: number,
): boolean {
  return userId === organizerId;
}

/**
 * Check if user can update challenge status (confirm/cancel)
 */
export function canUpdateChallengeStatus(params: {
  userId: number;
  organizerId: number;
  currentStatus: ChallengeStatus | null;
  newStatus: ChallengeStatus;
}): { canUpdate: boolean; reason?: string } {
  const { userId, organizerId, currentStatus, newStatus } = params;

  // Only organizer can update
  if (userId !== organizerId) {
    return {
      canUpdate: false,
      reason: "Solo el organizador puede modificar el reto",
    };
  }

  // Validate transition
  if (!isValidStatusTransition(currentStatus, newStatus)) {
    return { canUpdate: false, reason: "Transición de estado no permitida" };
  }

  return { canUpdate: true };
}

// ============================================
// Format Inference (visual only, no persistence)
// ============================================

/**
 * Infer format from maxPlayers (for UI display only)
 * This is computed, not stored in DB
 */
export function inferFormatFromMaxPlayers(maxPlayers: number): string {
  switch (maxPlayers) {
    case 1:
      return "Singles";
    case 2:
      return "Dobles";
    case 3:
      return "2v2";
    case 4:
      return "2v2";
    case 5:
      return "3v3";
    case 9:
      return "5v5";
    case 13:
      return "7v7";
    case 21:
      return "11v11";
    default:
      return `${maxPlayers} jugadores`;
  }
}
