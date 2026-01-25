/**
 * Challenges Service
 * Funciones SOLO para el Feed de Retos
 *
 * Un RETO se crea cuando una reserva tiene rsv_necesita_rival = 'SI'
 * Los retos provienen de la tabla `retos` vinculada con `reservas`
 */

import { ChallengesDatasource } from "@/datasources/supabase/challenges.datasource";
import { ReservationsDatasource } from "@/datasources/supabase/reservations.datasource";
import { CourtsDatasource } from "@/datasources/supabase/courts.datasource";
import { SportsDatasource } from "@/datasources/supabase/sports.datasource";
import { UsersDatasource } from "@/datasources/supabase/users.datasource";
import { MatchApplicationsDatasource } from "@/datasources/supabase/match_applications.datasource";
import { FavoriteCourtsDatasource } from "@/datasources/supabase/favorite_courts.datasource";

import { ChallengeStatus } from "@/types/enums/ChallengeStatus";
import { MatchStatus } from "@/types/enums/ProposalStatus";
import { YesNo } from "@/types/enums/UserRole";
import { ReservationStatus } from "@/types/enums/ReservationStatus";

import type { Challenge } from "@/types/entities/challenge.entity";
import type { Reservation } from "@/types/entities/reservation.entity";
import type { Court } from "@/types/entities/court.entity";
import type { Sport } from "@/types/entities/sport.entity";

import {
  mapToChallengeFeedItem,
  mapToChallengeDetail,
  mapToApplicationVM,
} from "../shared/mappers";

import { calculateDefaultExpiration } from "../shared/rules";

import type {
  ChallengeFeedResult,
  ChallengeDetailResult,
  ChallengeFiltersState,
  PaginationParams,
  GeoFilterParams,
  ChallengeFeedItemVM,
} from "../shared/types";

import { addDistanceToItems } from "../utils/geo";

// ============================================
// Feed de Retos
// ============================================

/**
 * Obtiene el feed de retos con filtros, paginación y geolocalización
 */
export async function getChallengeFeed(
  filters: ChallengeFiltersState,
  currentUserId?: number,
  pagination?: PaginationParams,
  geoFilter?: GeoFilterParams,
): Promise<ChallengeFeedResult> {
  const page = pagination?.page ?? 1;
  const pageSize = pagination?.pageSize ?? 20;

  // 1. Obtener retos según filtro de estado
  let challenges: Challenge[];

  if (filters.status === "my_challenges") {
    if (!currentUserId)
      return { challenges: [], total: 0, page, pageSize, hasMore: false };

    // Mis retos: reservas donde soy el reservador con needsOpponent
    const userReservations =
      await ReservationsDatasource.getByBookerId(currentUserId);
    const challengeIds = userReservations
      .filter((r) => r.challengeId)
      .map((r) => r.challengeId as number);

    if (challengeIds.length === 0) {
      return { challenges: [], total: 0, page, pageSize, hasMore: false };
    }

    challenges = await Promise.all(
      challengeIds.map((id) => ChallengesDatasource.getById(id)),
    );
  } else if (filters.status === "applied") {
    if (!currentUserId)
      return { challenges: [], total: 0, page, pageSize, hasMore: false };

    // Retos donde me postulé
    const userApplications =
      await MatchApplicationsDatasource.getByUserId(currentUserId);
    const challengeIds = [
      ...new Set(userApplications.map((a) => a.challengeId)),
    ];

    if (challengeIds.length === 0) {
      return { challenges: [], total: 0, page, pageSize, hasMore: false };
    }

    challenges = await Promise.all(
      challengeIds.map((id) => ChallengesDatasource.getById(id)),
    );
  } else if (filters.status === "open") {
    // Solo retos abiertos y no expirados
    challenges = await ChallengesDatasource.getOpen();
  } else {
    // Todos los retos
    challenges = await ChallengesDatasource.getAll();
  }

  // 2. Obtener reservas vinculadas
  const allReservations = await ReservationsDatasource.getAll();
  const reservationsByChallenge = new Map<number, Reservation>();
  for (const r of allReservations) {
    if (r.challengeId && r.needsOpponent === YesNo.YES) {
      reservationsByChallenge.set(r.challengeId, r);
    }
  }

  // 3. Filtrar retos que tienen reserva vinculada con needsOpponent
  const validChallenges = challenges.filter((c) =>
    reservationsByChallenge.has(c.id),
  );

  // 4. Obtener canchas
  const courtIds = [
    ...new Set(
      validChallenges.map((c) => reservationsByChallenge.get(c.id)!.courtId),
    ),
  ];
  const courts = await Promise.all(
    courtIds.map((id) => CourtsDatasource.getById(id)),
  );
  const courtsMap = new Map(courts.map((c) => [c.id, c]));

  // 5. Obtener deportes
  const sportIds = [...new Set(courts.map((c) => c.sportId))];
  const sports = await Promise.all(
    sportIds.map((id) => SportsDatasource.getById(id)),
  );
  const sportsMap = new Map(sports.map((s) => [s.id, s]));

  // 6. Aplicar filtro de deporte
  let filteredChallenges = validChallenges;
  if (filters.sportId) {
    filteredChallenges = validChallenges.filter((c) => {
      const res = reservationsByChallenge.get(c.id)!;
      const court = courtsMap.get(res.courtId);
      return court?.sportId === filters.sportId;
    });
  }

  // 7. Aplicar filtro de canchas favoritas (si existe)
  if (filters.favoriteCourtsOnly && currentUserId) {
    try {
      const favorites =
        await FavoriteCourtsDatasource.getByUserId(currentUserId);
      const favoriteCourtIds = new Set(favorites.map((f) => f.courtId));

      if (favoriteCourtIds.size > 0) {
        filteredChallenges = filteredChallenges.filter((c) => {
          const res = reservationsByChallenge.get(c.id)!;
          return favoriteCourtIds.has(res.courtId);
        });
      } else {
        // Usuario no tiene favoritas
        console.log(
          "[ChallengesService] Usuario sin canchas favoritas configuradas",
        );
      }
    } catch (err) {
      // Tabla podría no existir
      console.log(
        "[ChallengesService] Filtro de favoritas no disponible:",
        err,
      );
    }
  }

  // 8. Obtener organizadores
  const organizerIds = [
    ...new Set(
      filteredChallenges.map(
        (c) => reservationsByChallenge.get(c.id)!.bookerId,
      ),
    ),
  ];
  const organizers = await Promise.all(
    organizerIds.map((id) => UsersDatasource.getById(id)),
  );
  const organizersMap = new Map(organizers.map((u) => [u.id, u]));

  // 9. Contar postulaciones aceptadas por reto
  const allApplications = await MatchApplicationsDatasource.getAll();
  const confirmedCountMap = new Map<number, number>();
  for (const app of allApplications) {
    if (app.status === MatchStatus.ACCEPTED) {
      const current = confirmedCountMap.get(app.challengeId) || 0;
      confirmedCountMap.set(app.challengeId, current + 1);
    }
  }

  // 10. Mapear a ViewModels
  let feedItems: (ChallengeFeedItemVM & {
    courtLat?: number;
    courtLng?: number;
  })[] = filteredChallenges.map((challenge) => {
    const reservation = reservationsByChallenge.get(challenge.id)!;
    const court = courtsMap.get(reservation.courtId)!;
    const sport = sportsMap.get(court.sportId)!;
    const organizer = organizersMap.get(reservation.bookerId)!;
    const confirmedCount = confirmedCountMap.get(challenge.id) || 0;

    return {
      ...mapToChallengeFeedItem({
        challenge,
        reservation,
        court: { id: court.id, name: court.name, address: court.address },
        sport: { id: sport.id, name: sport.name },
        organizer: {
          id: organizer.id,
          firstName: organizer.firstName,
          lastName: organizer.lastName || undefined,
          profilePicture: organizer.profilePicture || undefined,
        },
        confirmedCount,
      }),
      courtLat: court.latitude,
      courtLng: court.longitude,
    };
  });

  // 11. Aplicar filtro de distancia
  if (geoFilter?.userLocation && geoFilter?.radiusKm) {
    const withCoords = feedItems.filter(
      (p) => p.courtLat !== undefined && p.courtLng !== undefined,
    );
    const withDistance = addDistanceToItems(
      withCoords.map((p) => ({
        ...p,
        latitude: p.courtLat!,
        longitude: p.courtLng!,
      })),
      geoFilter.userLocation,
    );
    feedItems = withDistance
      .filter((p) => p.distance <= geoFilter.radiusKm!)
      .map(({ latitude, longitude, distance, ...rest }) => ({
        ...rest,
        distance,
      })) as typeof feedItems;
  }

  // 12. Ordenar: no expirados primero, luego por fecha más cercana
  feedItems.sort((a, b) => {
    if (a.isExpired !== b.isExpired) {
      return a.isExpired ? 1 : -1;
    }
    return new Date(a.date).getTime() - new Date(b.date).getTime();
  });

  // 13. Paginar
  const total = feedItems.length;
  const startIndex = (page - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedItems = feedItems.slice(startIndex, endIndex);
  const hasMore = endIndex < total;

  // 14. Limpiar coords internos
  const cleanItems: ChallengeFeedItemVM[] = paginatedItems.map(
    ({ courtLat, courtLng, ...rest }) => rest as ChallengeFeedItemVM,
  );

  return {
    challenges: cleanItems,
    total,
    page,
    pageSize,
    hasMore,
  };
}

// ============================================
// Detalle del Reto
// ============================================

/**
 * Obtiene el detalle de un reto específico
 */
export async function getChallengeDetail(
  challengeId: number,
  currentUserId?: number,
): Promise<ChallengeDetailResult> {
  // 1. Obtener reto
  const challenge = await ChallengesDatasource.getById(challengeId);

  // 2. Obtener reserva vinculada
  const allReservations = await ReservationsDatasource.getAll();
  const reservation = allReservations.find(
    (r) => r.challengeId === challengeId,
  );

  if (!reservation) {
    throw new Error("Reserva no encontrada para este reto");
  }

  // 3. Obtener cancha y deporte
  const court = await CourtsDatasource.getById(reservation.courtId);
  const sport = await SportsDatasource.getById(court.sportId);

  // 4. Obtener organizador
  const organizer = await UsersDatasource.getById(reservation.bookerId);

  // 5. Obtener postulaciones con usuarios
  const applications =
    await MatchApplicationsDatasource.getByChallengeId(challengeId);
  const applicationsWithUsers = await Promise.all(
    applications.map(async (app) => ({
      application: app,
      user: await UsersDatasource.getById(app.userId),
    })),
  );

  // 6. Obtener postulación del usuario actual
  let userApplication = null;
  if (currentUserId) {
    const app = await MatchApplicationsDatasource.getByChallengeAndUserId(
      challengeId,
      currentUserId,
    );
    if (app) {
      const user = await UsersDatasource.getById(app.userId);
      userApplication = mapToApplicationVM(app, user);
    }
  }

  // 7. Mapear a VM
  const challengeDetail = mapToChallengeDetail({
    challenge,
    reservation,
    court,
    sport,
    organizer,
    applications: applicationsWithUsers,
  });

  return { challenge: challengeDetail, userApplication };
}

// ============================================
// Mis Retos
// ============================================

/**
 * Obtiene los retos creados por el usuario actual
 */
export async function getMyChallenges(
  currentUserId: number,
): Promise<ChallengeFeedResult> {
  return getChallengeFeed(
    { status: "my_challenges", sportId: null },
    currentUserId,
    { page: 1, pageSize: 50 },
  );
}

// ============================================
// Crear Reto (desde reserva)
// ============================================

interface CreateChallengeInput {
  maxPlayers: number;
  expiresAt: string;
  message?: string;
  date: string;
  startTime: string;
  endTime: string;
  courtId: number;
  pricePerHour: number;
}

interface CreateChallengeResult {
  challengeId: number;
  reservationId: number;
}

/**
 * Crea un nuevo reto (challenge + reserva vinculada)
 */
export async function createChallenge(
  input: CreateChallengeInput,
  currentUserId: number,
): Promise<CreateChallengeResult> {
  let challenge: Challenge | null = null;

  try {
    // 1. Crear el reto primero
    challenge = await ChallengesDatasource.create({
      status: ChallengeStatus.OPEN,
      maxPlayers: input.maxPlayers,
      confirmedPlayers: 0,
      expiresAt: input.expiresAt,
      message: input.message || "",
    });

    // 2. Crear la reserva vinculada
    const reservation = await ReservationsDatasource.create({
      date: input.date,
      startTime: input.startTime,
      endTime: input.endTime,
      status: ReservationStatus.PENDING,
      pricePerHour: input.pricePerHour,
      needsOpponent: YesNo.YES, // Esto es lo que marca que es un RETO
      bookerId: currentUserId,
      courtId: input.courtId,
      challengeId: challenge.id,
    });

    return {
      challengeId: challenge.id,
      reservationId: reservation.id,
    };
  } catch (error) {
    // Rollback si falló después de crear el challenge
    if (challenge) {
      try {
        await ChallengesDatasource.delete(challenge.id);
        console.log(
          `[ChallengesService] Rolled back challenge ${challenge.id}`,
        );
      } catch (deleteError) {
        console.error("[ChallengesService] Rollback failed:", deleteError);
      }
    }
    throw error;
  }
}

// ============================================
// Actualizar Estado del Reto
// ============================================

/**
 * Actualiza el estado de un reto (solo organizador)
 */
export async function updateChallengeStatus(
  challengeId: number,
  newStatus: ChallengeStatus,
  currentUserId: number,
): Promise<Challenge> {
  // Verificar que es el organizador
  const allReservations = await ReservationsDatasource.getAll();
  const reservation = allReservations.find(
    (r) => r.challengeId === challengeId,
  );

  if (!reservation || reservation.bookerId !== currentUserId) {
    throw new Error("Solo el organizador puede modificar el reto");
  }

  return ChallengesDatasource.update(challengeId, { status: newStatus });
}

// ============================================
// Helpers
// ============================================

/**
 * Obtiene lista de deportes (para filtros)
 */
export async function getSports(): Promise<Sport[]> {
  return SportsDatasource.getAll();
}

/**
 * Obtiene lista de canchas (para crear reto)
 */
export async function getCourts(): Promise<Court[]> {
  return CourtsDatasource.getAll();
}

/**
 * Calcula expiración por defecto
 */
export function getDefaultExpiration(date: string, startTime: string): string {
  return calculateDefaultExpiration(date, startTime);
}

// ============================================
// Export all functions
// ============================================

export const ChallengesService = {
  getChallengeFeed,
  getChallengeDetail,
  getMyChallenges,
  createChallenge,
  updateChallengeStatus,
  getSports,
  getCourts,
  getDefaultExpiration,
};
