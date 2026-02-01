/**
 * Shared Types for Retos & Postulaciones Module
 *
 * Definiciones claras:
 * - RETO: Creado cuando una reserva tiene rsv_necesita_rival = 'SI'
 *         Almacenado en tabla `retos` vinculado por reservas.rsv_reto → retos.rto_id
 * - POSTULACIÓN: Cuando un usuario aplica a un reto → tabla `reto_postulaciones`
 */

import { ChallengeStatus } from "@/types/enums/ChallengeStatus";
import { MatchStatus } from "@/types/enums/ProposalStatus";

// ============================================
// Enums para UI
// ============================================

/**
 * Estados del Reto para mostrar en UI
 * Mapeados desde ChallengeStatus de BD
 */
export const ChallengeStatusLabels: Record<ChallengeStatus, string> = {
  [ChallengeStatus.OPEN]: "Abierto",
  [ChallengeStatus.FULL]: "Completo",
  [ChallengeStatus.CONFIRMED]: "Confirmado",
  [ChallengeStatus.CANCELLED]: "Cancelado",
};

/**
 * Estados de Postulación para mostrar en UI
 */
export const ApplicationStatusLabels: Record<MatchStatus, string> = {
  [MatchStatus.PENDING]: "Pendiente",
  [MatchStatus.ACCEPTED]: "Aceptada",
  [MatchStatus.REJECTED]: "Rechazada",
  [MatchStatus.CANCELLED]: "Cancelada",
};

// ============================================
// View Models para Feed de Retos
// ============================================

/**
 * Organizador del reto (quien creó la reserva)
 */
export interface ChallengeOrganizerVM {
  id: number;
  firstName: string;
  lastName: string;
  profilePicture: string | null;
  phone: string | null;
}

/**
 * Ubicación del reto (cancha)
 */
export interface ChallengeLocationVM {
  courtId: number;
  courtName: string;
  address: string;
  latitude: number;
  longitude: number;
  pricePerHour: number;
  sportId: number;
  sportName: string;
}

/**
 * Item del Feed de Retos (lista)
 */
export interface ChallengeFeedItemVM {
  // Identifiers
  id: number; // rto_id
  reservationId: number;

  // Status
  status: ChallengeStatus;
  isExpired: boolean;
  isExpiringSoon: boolean;

  // Players
  maxPlayers: number;
  playersConfirmed: number;
  playersNeeded: number;

  // Schedule
  date: string;
  startTime: string;
  endTime: string;
  expiresAt: string;

  // Location
  courtId: number;
  courtName: string;
  courtAddress: string;
  sportId: number;
  sportName: string;

  // Organizer
  organizerId: number;
  organizerName: string;
  organizerAvatar: string | null;
  organizerRating: number | null;

  // Message/Description from rto_mensaje
  description: string | null;

  // Optional: distance if geo filter is active
  distance?: number;

  // User context - if user has applied to this challenge
  hasApplied?: boolean;
  userApplicationStatus?: string | null;
  applicationId?: number; // ID de la postulación si el usuario se postuló
}

/**
 * Detalle completo del Reto
 */
export interface ChallengeDetailVM {
  // Reto data
  id: number;
  status: ChallengeStatus;
  maxPlayers: number;
  playersConfirmed: number;
  expiresAt: string;
  createdAt: string;
  description: string | null; // rto_mensaje

  // Reserva data
  reservationId: number;
  date: string;
  startTime: string;
  endTime: string;
  pricePerHour: number;

  // Ubicación
  location: ChallengeLocationVM;

  // Deporte
  sport: { id: number; name: string };

  // Organizador
  organizer: ChallengeOrganizerVM;

  // Postulaciones
  confirmedApplications: ApplicationVM[];
  pendingApplications: ApplicationVM[];

  // Computed
  isExpired: boolean;
  playersNeeded: number;
}

// ============================================
// View Models para Postulaciones
// ============================================

/**
 * Postulación de un usuario a un reto
 */
export interface ApplicationVM {
  id: number; // rtp_id
  challengeId: number;
  userId: number;
  firstName: string;
  lastName: string;
  profilePicture: string | null;
  phone: string | null;
  status: MatchStatus;
  appliedAt: string; // rtp_fecha
  playersCount?: number; // rtp_cantidad_jugadores (si existe)
}

// ============================================
// Filtros
// ============================================

export type ChallengeStatusFilter =
  | "all"
  | "open"
  | "my_challenges"
  | "applied";
export type SportFilterValue = "all" | string;
export type DistanceFilter = number | null; // km or null for no filter

/**
 * Estado de filtros para el feed de retos
 * Renombrado de ChallengeFilters para evitar conflicto con componente ChallengeFilters
 */
export interface ChallengeFiltersState {
  status: ChallengeStatusFilter;
  sportId?: number | null;
  sportName?: string | null;
  distance?: DistanceFilter;
  favoriteCourtsOnly?: boolean;
}

// ============================================
// Pagination
// ============================================

export interface PaginationParams {
  page?: number;
  pageSize?: number;
}

export interface GeoFilterParams {
  userLocation?: { latitude: number; longitude: number };
  radiusKm?: number;
}

// ============================================
// Service Results
// ============================================

export interface ChallengeFeedResult {
  challenges: ChallengeFeedItemVM[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface ChallengeDetailResult {
  challenge: ChallengeDetailVM;
  userApplication: ApplicationVM | null;
}

// ============================================
// Inputs para mutations
// ============================================

export interface ApplyToChallengeInput {
  challengeId: number;
  userId: number;
  playersCount: number; // Cantidad de jugadores que lleva
}

export interface UpdateApplicationInput {
  applicationId: number;
  status: MatchStatus;
}
