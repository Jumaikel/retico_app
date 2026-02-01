/**
 * Shared Mappers for Retos & Postulaciones
 *
 * Transforma entidades de BD a ViewModels para UI
 */

import type { Challenge } from "@/types/entities/challenge.entity";
import type { Reservation } from "@/types/entities/reservation.entity";
import type { MatchApplication } from "@/types/entities/match_application.entity";
import type { User } from "@/types/entities/user.entity";
import type { Court } from "@/types/entities/court.entity";
import type { Sport } from "@/types/entities/sport.entity";
import { ChallengeStatus } from "@/types/enums/ChallengeStatus";
import { MatchStatus } from "@/types/enums/ProposalStatus";

import type {
  ChallengeFeedItemVM,
  ChallengeDetailVM,
  ChallengeOrganizerVM,
  ChallengeLocationVM,
  ApplicationVM,
} from "./types";

// ============================================
// Expiration Helpers
// ============================================

/**
 * Verifica si un reto ha expirado
 */
export function isChallengeExpired(expiresAt: string): boolean {
  return new Date(expiresAt) < new Date();
}

/**
 * Verifica si un reto está por expirar (dentro de X horas)
 */
export function isChallengeExpiringSoon(
  expiresAt: string,
  hoursThreshold = 24,
): boolean {
  const expiresDate = new Date(expiresAt);
  const now = new Date();
  const hoursLeft = (expiresDate.getTime() - now.getTime()) / (1000 * 60 * 60);
  return hoursLeft > 0 && hoursLeft <= hoursThreshold;
}

/**
 * Calcula jugadores necesarios
 */
export function calculatePlayersNeeded(
  maxPlayers: number,
  confirmedPlayers: number,
): number {
  return Math.max(0, maxPlayers - confirmedPlayers);
}

// ============================================
// User Mappers
// ============================================

/**
 * Mapea User a ChallengeOrganizerVM
 */
export function mapUserToOrganizer(user: User): ChallengeOrganizerVM {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName || "",
    profilePicture: user.profilePicture || null,
    phone: user.phone || null,
  };
}

// ============================================
// Location Mappers
// ============================================

/**
 * Mapea Court + Sport a ChallengeLocationVM
 */
export function mapCourtToLocation(
  court: Court,
  sport: Sport,
): ChallengeLocationVM {
  return {
    courtId: court.id,
    courtName: court.name,
    address: court.address,
    latitude: court.latitude,
    longitude: court.longitude,
    pricePerHour: court.pricePerHour,
    sportId: sport.id,
    sportName: sport.name,
  };
}

// ============================================
// Application Mappers
// ============================================

/**
 * Mapea MatchApplication + User a ApplicationVM
 */
export function mapToApplicationVM(
  application: MatchApplication,
  user: User,
): ApplicationVM {
  return {
    id: application.id,
    challengeId: application.challengeId,
    userId: user.id,
    firstName: user.firstName,
    lastName: user.lastName || "",
    profilePicture: user.profilePicture || null,
    phone: user.phone || null,
    status: application.status || MatchStatus.PENDING,
    appliedAt: application.date || new Date().toISOString(),
    // playersCount: application.playersCount, // TODO: Añadir cuando exista en BD
  };
}

// ============================================
// Challenge Feed Item Mapper
// ============================================

interface FeedItemMapperInput {
  challenge: Challenge;
  reservation: Reservation;
  court: { name: string; address: string; id?: number };
  sport: { name: string; id?: number };
  organizer: {
    id?: number;
    firstName: string;
    lastName?: string;
    profilePicture?: string;
  };
  confirmedCount: number;
  organizerRating?: number | null;
}

/**
 * Mapea datos de BD a ChallengeFeedItemVM para la lista
 */
export function mapToChallengeFeedItem(
  input: FeedItemMapperInput,
): ChallengeFeedItemVM {
  const { challenge, reservation, court, sport, organizer, confirmedCount, organizerRating } =
    input;

  const isExpired = isChallengeExpired(challenge.expiresAt);
  const isExpiringSoon =
    !isExpired && isChallengeExpiringSoon(challenge.expiresAt);

  return {
    id: challenge.id,
    reservationId: reservation.id,
    status: challenge.status || ChallengeStatus.OPEN,
    isExpired,
    isExpiringSoon,
    maxPlayers: challenge.maxPlayers,
    playersConfirmed: confirmedCount,
    playersNeeded: calculatePlayersNeeded(challenge.maxPlayers, confirmedCount),
    date: reservation.date,
    startTime: reservation.startTime,
    endTime: reservation.endTime,
    expiresAt: challenge.expiresAt,
    courtId: court.id || reservation.courtId,
    courtName: court.name,
    courtAddress: court.address,
    sportId: sport.id || 0,
    sportName: sport.name,
    organizerId: organizer.id || reservation.bookerId,
    organizerName: `${organizer.firstName} ${organizer.lastName || ""}`.trim(),
    organizerAvatar: organizer.profilePicture || null,
    organizerRating: organizerRating ?? null,
    description: challenge.message || null,
    hasApplied: false, // Se actualiza en el servicio si corresponde
    userApplicationStatus: null,
    applicationId: undefined, // Se actualiza en el servicio si corresponde
  };
}

// ============================================
// Challenge Detail Mapper
// ============================================

interface DetailMapperInput {
  challenge: Challenge;
  reservation: Reservation;
  court: Court;
  sport: Sport;
  organizer: User;
  applications: { application: MatchApplication; user: User }[];
}

/**
 * Mapea datos de BD a ChallengeDetailVM
 */
export function mapToChallengeDetail(
  input: DetailMapperInput,
): ChallengeDetailVM {
  const { challenge, reservation, court, sport, organizer, applications } =
    input;

  const confirmedApplications = applications
    .filter((a) => a.application.status === MatchStatus.ACCEPTED)
    .map((a) => mapToApplicationVM(a.application, a.user));

  const pendingApplications = applications
    .filter((a) => a.application.status === MatchStatus.PENDING)
    .map((a) => mapToApplicationVM(a.application, a.user));

  // Usar el valor de la BD directamente
  const confirmedCount = challenge.confirmedPlayers || 0;
  const isExpired = isChallengeExpired(challenge.expiresAt);

  return {
    id: challenge.id,
    status: challenge.status || ChallengeStatus.OPEN,
    maxPlayers: challenge.maxPlayers,
    playersConfirmed: confirmedCount,
    expiresAt: challenge.expiresAt,
    createdAt: challenge.createdAt || new Date().toISOString(),
    description: challenge.message || null,
    reservationId: reservation.id,
    date: reservation.date,
    startTime: reservation.startTime,
    endTime: reservation.endTime,
    pricePerHour: reservation.pricePerHour,
    location: mapCourtToLocation(court, sport),
    sport: { id: sport.id, name: sport.name },
    organizer: mapUserToOrganizer(organizer),
    confirmedApplications,
    pendingApplications,
    isExpired,
    playersNeeded: calculatePlayersNeeded(challenge.maxPlayers, confirmedCount),
  };
}
