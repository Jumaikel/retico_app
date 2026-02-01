/**
 * Proposal View Models
 * Types for UI representation (no skillLevel, no format - cleaned per PROPOSALS_ANALYSIS)
 */

import type { Challenge } from "@/types/entities/challenge.entity";
import type { Reservation } from "@/types/entities/reservation.entity";
import type { MatchApplication } from "@/types/entities/match_application.entity";
import type { User } from "@/types/entities/user.entity";
import type { Court } from "@/types/entities/court.entity";
import type { Sport } from "@/types/entities/sport.entity";
import { ChallengeStatus } from "@/types/enums/ChallengeStatus";
import { MatchStatus } from "@/types/enums/ProposalStatus";

// ============================================
// View Models for UI
// ============================================

export interface ProposalOrganizerVM {
  id: number;
  firstName: string;
  lastName: string;
  profilePicture: string | null;
  phone: string | null;
}

export interface ProposalParticipantVM {
  id: number;
  applicationId: number;
  firstName: string;
  lastName: string;
  profilePicture: string | null;
  applicationStatus: MatchStatus;
  appliedAt: string;
  phone: string | null;
  rating: number | null;
  myRating: number | null;
}

export interface ProposalLocationVM {
  courtId: number;
  courtName: string;
  address: string;
  latitude: number;
  longitude: number;
  pricePerHour: number;
  sportId: number;
  sportName: string;
}

export interface ProposalVM {
  // Challenge data
  id: number;
  status: ChallengeStatus;
  maxPlayers: number;
  playersConfirmed: number;
  expiresAt: string;
  createdAt: string;
  description: string | null; // maps to rto_mensaje

  // Reservation data
  reservationId: number;
  date: string;
  startTime: string;
  endTime: string;
  pricePerHour: number;

  // Location
  location: ProposalLocationVM;

  // Sport (for header display)
  sport: { id: number; name: string };

  // Organizer (from reservation.bookerId)
  organizer: ProposalOrganizerVM;

  // Participants
  confirmedParticipants: ProposalParticipantVM[];
  pendingParticipants: ProposalParticipantVM[];

  // Computed
  isExpired: boolean;
  playersNeeded: number;
}

// ============================================
// Mappers
// ============================================

/**
 * Maps a User entity to ProposalOrganizerVM
 */
export function mapUserToOrganizer(user: User): ProposalOrganizerVM {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName || "",
    profilePicture: user.profilePicture || null,
    phone: user.phone || null,
  };
}

/**
 * Maps a MatchApplication + User to ProposalParticipantVM
 */
export function mapApplicationToParticipant(
  application: MatchApplication,
  user: User,
  rating: number | null = null,
  myRating: number | null = null,
): ProposalParticipantVM {
  return {
    id: user.id,
    applicationId: application.id,
    firstName: user.firstName,
    lastName: user.lastName || "",
    profilePicture: user.profilePicture || null,
    applicationStatus: application.status || MatchStatus.PENDING,
    appliedAt: application.date || new Date().toISOString(),
    phone: user.phone || null,
    rating: rating,
    myRating: myRating,
  };
}

/**
 * Maps Court + Sport to ProposalLocationVM
 */
export function mapCourtToLocation(
  court: Court,
  sport: Sport,
): ProposalLocationVM {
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

/**
 * Checks if a challenge is expired based on expiresAt
 */
export function isChallengeExpired(expiresAt: string): boolean {
  return new Date(expiresAt) < new Date();
}

/**
 * Calculate players still needed
 */
export function calculatePlayersNeeded(
  maxPlayers: number,
  confirmedPlayers: number,
): number {
  return Math.max(0, maxPlayers - confirmedPlayers);
}

/**
 * Full mapper: combines Challenge + Reservation + Court + Sport + Users + Applications
 * into a ProposalVM
 */
export function mapToProposalVM(params: {
  challenge: Challenge;
  reservation: Reservation;
  court: Court;
  sport: Sport;
  organizer: User;
  applications: { application: MatchApplication; user: User; rating?: number | null; myRating?: number | null }[];
}): ProposalVM {
  const { challenge, reservation, court, sport, organizer, applications } =
    params;

  const confirmedParticipants = applications
    .filter((a) => a.application.status === MatchStatus.ACCEPTED)
    .map((a) => mapApplicationToParticipant(a.application, a.user, a.rating ?? null, a.myRating ?? null));

  const pendingParticipants = applications
    .filter((a) => a.application.status === MatchStatus.PENDING)
    .map((a) => mapApplicationToParticipant(a.application, a.user, a.rating ?? null, a.myRating ?? null));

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

    confirmedParticipants,
    pendingParticipants,

    isExpired,
    playersNeeded: calculatePlayersNeeded(challenge.maxPlayers, confirmedCount),
  };
}

/**
 * Lightweight mapper for list view (minimal data)
 */
export interface ProposalListItemVM {
  id: number;
  status: ChallengeStatus;
  maxPlayers: number;
  playersConfirmed: number;
  expiresAt: string;
  isExpired: boolean;
  isExpiringSoon: boolean;
  playersNeeded: number;

  date: string;
  startTime: string;
  endTime: string;

  courtName: string;
  courtAddress: string;
  sportName: string;

  organizerName: string;
  organizerAvatar: string | null;
}

export function mapToProposalListItem(params: {
  challenge: Challenge;
  reservation: Reservation;
  court: { name: string; address: string };
  sport: { name: string };
  organizer: {
    firstName: string;
    lastName?: string | null;
    profilePicture?: string | null;
  };
  confirmedCount: number;
}): ProposalListItemVM {
  const { challenge, reservation, court, sport, organizer, confirmedCount } =
    params;
  const isExpired = isChallengeExpired(challenge.expiresAt);
  const isExpiringSoon = isExpiringSoonCheck(challenge.expiresAt);

  return {
    id: challenge.id,
    status: challenge.status || ChallengeStatus.OPEN,
    maxPlayers: challenge.maxPlayers,
    playersConfirmed: confirmedCount,
    expiresAt: challenge.expiresAt,
    isExpired,
    isExpiringSoon,
    playersNeeded: calculatePlayersNeeded(challenge.maxPlayers, confirmedCount),

    date: reservation.date,
    startTime: reservation.startTime,
    endTime: reservation.endTime,

    courtName: court.name,
    courtAddress: court.address,
    sportName: sport.name,

    organizerName: `${organizer.firstName} ${organizer.lastName || ""}`.trim(),
    organizerAvatar: organizer.profilePicture || null,
  };
}

/**
 * Check if expires within 4 hours
 */
function isExpiringSoonCheck(expiresAt: string): boolean {
  const expDate = new Date(expiresAt);
  const now = new Date();
  const fourHoursFromNow = new Date(now.getTime() + 4 * 60 * 60 * 1000);
  return expDate > now && expDate <= fourHoursFromNow;
}
