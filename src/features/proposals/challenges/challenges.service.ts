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
import { NotificationsDatasource } from "@/datasources/supabase/notifications.datasource";
import { PlayerRatingsDatasource } from "@/datasources/supabase/player_ratings.datasource";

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
  // También excluir retos CONFIRMED del feed general (solo visible en "Mis Retos")
  let validChallenges = challenges.filter((c) =>
    reservationsByChallenge.has(c.id),
  );

  // Filtros para el feed general de "Retos" (excepto en "my_challenges" y "applied")
  if (filters.status !== "my_challenges" && filters.status !== "applied") {
    validChallenges = validChallenges.filter((c) => {
      // Solo mostrar retos OPEN o FULL
      const isOpenOrFull =
        c.status === ChallengeStatus.OPEN || c.status === ChallengeStatus.FULL;

      // Excluir retos vencidos
      const isNotExpired = new Date(c.expiresAt) > new Date();

      return isOpenOrFull && isNotExpired;
    });
  }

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

  // 6. Aplicar filtro de deporte (por nombre o ID)
  let filteredChallenges = validChallenges;
  if (filters.sportId) {
    filteredChallenges = validChallenges.filter((c) => {
      const res = reservationsByChallenge.get(c.id)!;
      const court = courtsMap.get(res.courtId);
      return court?.sportId === filters.sportId;
    });
  } else if (filters.sportName) {
    filteredChallenges = validChallenges.filter((c) => {
      const res = reservationsByChallenge.get(c.id)!;
      const court = courtsMap.get(res.courtId);
      const sport = court ? sportsMap.get(court.sportId) : null;
      return sport?.name === filters.sportName;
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
        // Usuario no tiene favoritas - retornar lista vacía
        console.log(
          "[ChallengesService] Usuario sin canchas favoritas configuradas",
        );
        filteredChallenges = [];
      }
    } catch (err) {
      // Tabla podría no existir - retornar lista vacía para evitar mostrar todos los retos
      console.log(
        "[ChallengesService] Filtro de favoritas no disponible:",
        err,
      );
      filteredChallenges = [];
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

  // 8.1. Obtener ratings de organizadores
  const organizersRatings = await Promise.all(
    organizerIds.map((id) => PlayerRatingsDatasource.getByUserId(id)),
  );
  const organizersRatingMap = new Map<number, number>();
  organizersRatings.forEach((ratings, index) => {
    if (ratings.length > 0) {
      const avgRating =
        ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length;
      organizersRatingMap.set(organizerIds[index], avgRating);
    }
  });

  // 9. Usar confirmedPlayers de la BD (ya no necesitamos contar manualmente)
  // El campo rto_jugadores_confirmados se actualiza al aceptar/cancelar postulaciones

  // 10. Mapear a ViewModels con datos adicionales para ordenamiento
  let feedItems: (ChallengeFeedItemVM & {
    courtLat?: number;
    courtLng?: number;
    courtVerified?: boolean;
  })[] = filteredChallenges.map((challenge) => {
    const reservation = reservationsByChallenge.get(challenge.id)!;
    const court = courtsMap.get(reservation.courtId)!;
    const sport = sportsMap.get(court.sportId)!;
    const organizer = organizersMap.get(reservation.bookerId)!;
    // Usar el valor de la BD directamente
    const confirmedCount = challenge.confirmedPlayers || 0;
    const organizerRating =
      organizersRatingMap.get(reservation.bookerId) ?? null;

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
        organizerRating,
      }),
      courtLat: court.latitude,
      courtLng: court.longitude,
      courtVerified: court.verified === YesNo.YES,
    };
  });

  // 11. Calcular distancias si hay ubicación del usuario (sin filtrar por radio)
  if (geoFilter?.userLocation) {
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
    feedItems = withDistance.map(
      ({ latitude, longitude, distance, ...rest }) => ({
        ...rest,
        distance,
      }),
    ) as typeof feedItems;
  }

  // 12. Ordenar por múltiples criterios:
  // 1. No expirados primero
  // 2. Canchas verificadas primero
  // 3. Por cercanía (si hay ubicación del usuario)
  // 4. Por fecha más cercana
  feedItems.sort((a, b) => {
    // Primero: no expirados
    if (a.isExpired !== b.isExpired) {
      return a.isExpired ? 1 : -1;
    }

    // Segundo: canchas verificadas primero
    if (a.courtVerified !== b.courtVerified) {
      return a.courtVerified ? -1 : 1; // Verificadas primero
    }

    // Tercero: por cercanía (si existe)
    if (a.distance !== undefined && b.distance !== undefined) {
      return a.distance - b.distance;
    }

    // Cuarto: por fecha más cercana
    return new Date(a.date).getTime() - new Date(b.date).getTime();
  });

  // 13. Paginar
  const total = feedItems.length;
  const startIndex = (page - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedItems = feedItems.slice(startIndex, endIndex);
  const hasMore = endIndex < total;

  // 14. Limpiar campos auxiliares
  const cleanItems: ChallengeFeedItemVM[] = paginatedItems.map(
    ({ courtLat, courtLng, courtVerified, ...rest }) =>
      rest as ChallengeFeedItemVM,
  );

  // 15. Actualizar hasApplied y applicationId si hay currentUserId
  if (currentUserId) {
    const userApplications =
      await MatchApplicationsDatasource.getByUserId(currentUserId);
    const applicationsMap = new Map(
      userApplications.map((app) => [app.challengeId, app]),
    );

    cleanItems.forEach((item) => {
      const application = applicationsMap.get(item.id);
      if (application) {
        item.hasApplied = true;
        item.userApplicationStatus = application.status;
        item.applicationId = application.id;
      }
    });
  }

  // 16. Retornar resultado
  return {
    challenges: cleanItems,
    total,
    page,
    pageSize,
    hasMore,
  };
}

// ============================================
// Feed de Retos para Administradores
// ============================================

/**
 * Obtiene el feed de retos filtrados por las canchas del administrador
 * Solo muestra retos que están en canchas que el admin gestiona
 */
export async function getAdminChallengeFeed(
  adminId: number,
  filters: Omit<ChallengeFiltersState, "status">,
  pagination?: PaginationParams,
  geoFilter?: GeoFilterParams,
): Promise<ChallengeFeedResult> {
  const page = pagination?.page ?? 1;
  const pageSize = pagination?.pageSize ?? 20;

  // 1. Obtener canchas del administrador
  const adminCourts = await CourtsDatasource.getByAdminId(adminId);
  const courtIds = adminCourts.map((c) => c.id);

  if (courtIds.length === 0) {
    return { challenges: [], total: 0, page, pageSize, hasMore: false };
  }

  // 2. Obtener todas las reservas vinculadas a esas canchas con needsOpponent
  const allReservations = await ReservationsDatasource.getAll();
  const adminReservations = allReservations.filter(
    (r) =>
      r.challengeId &&
      r.needsOpponent === YesNo.YES &&
      courtIds.includes(r.courtId),
  );

  if (adminReservations.length === 0) {
    return { challenges: [], total: 0, page, pageSize, hasMore: false };
  }

  // 3. Obtener los retos asociados a esas reservas
  const challengeIds = adminReservations.map((r) => r.challengeId as number);
  const challenges = await Promise.all(
    challengeIds.map((id) => ChallengesDatasource.getById(id)),
  );

  // 4. Filtrar por estado (solo OPEN, FULL, CONFIRMED)
  let validChallenges = challenges.filter(
    (c) =>
      c.status === ChallengeStatus.OPEN ||
      c.status === ChallengeStatus.FULL ||
      c.status === ChallengeStatus.CONFIRMED,
  );

  // 5. Filtrar por expiración (excluir vencidos)
  validChallenges = validChallenges.filter(
    (c) => new Date(c.expiresAt) > new Date(),
  );

  // 6. Crear mapas de datos relacionados
  const reservationsByChallenge = new Map(
    adminReservations.map((r) => [r.challengeId as number, r]),
  );

  const courtsMap = new Map(adminCourts.map((c) => [c.id, c]));

  // 7. Obtener deportes
  const sportIds = [...new Set(adminCourts.map((c) => c.sportId))];
  const sports = await Promise.all(
    sportIds.map((id) => SportsDatasource.getById(id)),
  );
  const sportsMap = new Map(sports.map((s) => [s.id, s]));

  // 8. Obtener organizadores (bookers de las reservas)
  const bookerIds = [...new Set(adminReservations.map((r) => r.bookerId))];
  const bookers = await Promise.all(
    bookerIds.map((id) => UsersDatasource.getById(id)),
  );
  const bookersMap = new Map(bookers.map((u) => [u.id, u]));

  // 8.1. Obtener ratings de organizadores
  const bookersRatings = await Promise.all(
    bookerIds.map((id) => PlayerRatingsDatasource.getByUserId(id)),
  );
  const bookersRatingMap = new Map<number, number>();
  bookersRatings.forEach((ratings, index) => {
    if (ratings.length > 0) {
      const avgRating =
        ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length;
      bookersRatingMap.set(bookerIds[index], avgRating);
    }
  });

  // 9. Obtener postulaciones confirmadas para cada reto
  const allApplications = await MatchApplicationsDatasource.getAll();
  const applicationsByChallenge = new Map<number, number>();

  for (const app of allApplications) {
    if (app.status === MatchStatus.ACCEPTED) {
      const count = applicationsByChallenge.get(app.challengeId) || 0;
      applicationsByChallenge.set(app.challengeId, count + 1);
    }
  }

  // 10. Aplicar filtro de deporte si está presente
  if (filters.sportName) {
    const sportToFilter = sports.find((s) => s.name === filters.sportName);
    if (sportToFilter) {
      const courtsOfSport = adminCourts.filter(
        (c) => c.sportId === sportToFilter.id,
      );
      const courtIdsOfSport = new Set(courtsOfSport.map((c) => c.id));
      validChallenges = validChallenges.filter((c) => {
        const reservation = reservationsByChallenge.get(c.id);
        return reservation && courtIdsOfSport.has(reservation.courtId);
      });
    }
  }

  // 11. Calcular paginación
  const total = validChallenges.length;
  const startIndex = (page - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedChallenges = validChallenges.slice(startIndex, endIndex);
  const hasMore = endIndex < total;

  // 12. Mapear a ViewModels
  const items: ChallengeFeedItemVM[] = paginatedChallenges.map((challenge) => {
    const reservation = reservationsByChallenge.get(challenge.id)!;
    const court = courtsMap.get(reservation.courtId)!;
    const sport = sportsMap.get(court.sportId)!;
    const organizer = bookersMap.get(reservation.bookerId)!;
    const confirmedPlayers = applicationsByChallenge.get(challenge.id) || 0;
    const organizerRating = bookersRatingMap.get(reservation.bookerId) ?? null;

    return mapToChallengeFeedItem({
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
      confirmedCount: confirmedPlayers,
      organizerRating,
    });
  });

  return {
    challenges: items,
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
// Actualizar Jugadores Confirmados
// ============================================

interface UpdateConfirmedPlayersResult {
  challenge: Challenge;
  isFull: boolean;
  isConfirmed: boolean;
  notificationsSent: string[];
}

/**
 * Actualiza el contador de jugadores confirmados (solo organizador)
 * Maneja automáticamente el cierre del reto si se alcanza el cupo
 */
export async function updateConfirmedPlayers(
  challengeId: number,
  newCount: number,
  currentUserId: number,
): Promise<UpdateConfirmedPlayersResult> {
  // 1. Verificar que es el organizador
  const allReservations = await ReservationsDatasource.getAll();
  const reservation = allReservations.find(
    (r) => r.challengeId === challengeId,
  );

  if (!reservation || reservation.bookerId !== currentUserId) {
    throw new Error("Solo el organizador puede modificar el reto");
  }

  // 2. Obtener reto actual
  const challenge = await ChallengesDatasource.getById(challengeId);

  // 3. Validar que el nuevo contador no exceda el máximo
  if (newCount < 0) {
    throw new Error("El número de jugadores no puede ser negativo");
  }
  if (newCount > challenge.maxPlayers) {
    throw new Error(`El máximo de jugadores es ${challenge.maxPlayers}`);
  }

  // 4. Actualizar el contador
  const updatedChallenge = await ChallengesDatasource.update(challengeId, {
    confirmedPlayers: newCount,
  });

  const notificationsSent: string[] = [];
  let newStatus = updatedChallenge.status;

  // 5. Verificar si se alcanzó el cupo máximo
  const isFull = newCount >= challenge.maxPlayers;

  if (isFull && updatedChallenge.status === ChallengeStatus.OPEN) {
    // Cambiar estado a FULL
    await ChallengesDatasource.update(challengeId, {
      status: ChallengeStatus.FULL,
    });
    newStatus = ChallengeStatus.FULL;

    // 6. Notificar al organizador
    const organizer = await UsersDatasource.getById(currentUserId);
    await NotificationsDatasource.create({
      type: "CHALLENGE_FULL",
      entity: "reto",
      entityId: challengeId,
      title: "¡Tu reto está completo!",
      body: `Has alcanzado el cupo máximo de ${challenge.maxPlayers} jugadores.`,
      userId: currentUserId,
    });
    notificationsSent.push("Organizador notificado: reto completo");

    // 7. Notificar al admin de la cancha
    const court = await CourtsDatasource.getById(reservation.courtId);
    if (court.adminId) {
      await NotificationsDatasource.create({
        type: "CHALLENGE_FULL",
        entity: "reto",
        entityId: challengeId,
        title: "Reto completado en tu cancha",
        body: `${organizer.firstName} ${organizer.lastName || ""} ha completado su reto para el ${reservation.date}.`,
        userId: court.adminId,
      });
      notificationsSent.push("Admin de cancha notificado");
    }
  }

  // 8. Retornar resultado
  return {
    challenge: {
      ...updatedChallenge,
      status: newStatus,
      confirmedPlayers: newCount,
    },
    isFull,
    isConfirmed: newStatus === ChallengeStatus.CONFIRMED,
    notificationsSent,
  };
}

// ============================================
// Confirmar Reto (Cerrar manualmente)
// ============================================

interface ConfirmChallengeResult {
  challenge: Challenge;
  reservation: Reservation;
  notificationsSent: string[];
}

/**
 * Confirma un reto y actualiza la reserva como ACEPTADA
 * Esto marca el reto como listo para jugar
 */
export async function confirmChallenge(
  challengeId: number,
  currentUserId: number,
): Promise<ConfirmChallengeResult> {
  // 1. Verificar que es el organizador
  const allReservations = await ReservationsDatasource.getAll();
  const reservation = allReservations.find(
    (r) => r.challengeId === challengeId,
  );

  if (!reservation || reservation.bookerId !== currentUserId) {
    throw new Error("Solo el organizador puede confirmar el reto");
  }

  // 2. Actualizar estado del reto a CONFIRMED
  const updatedChallenge = await ChallengesDatasource.update(challengeId, {
    status: ChallengeStatus.CONFIRMED,
  });

  // 3. Actualizar reserva a ACEPTADA
  const updatedReservation = await ReservationsDatasource.update(
    reservation.id,
    { status: ReservationStatus.ACCEPTED },
  );

  const notificationsSent: string[] = [];

  // 4. Notificar al admin de la cancha
  const court = await CourtsDatasource.getById(reservation.courtId);
  const organizer = await UsersDatasource.getById(currentUserId);

  if (court.adminId) {
    await NotificationsDatasource.create({
      type: "RESERVATION_CONFIRMED",
      entity: "reserva",
      entityId: reservation.id,
      title: "Reserva confirmada",
      body: `${organizer.firstName} ${organizer.lastName || ""} ha confirmado su reserva para el ${reservation.date}.`,
      userId: court.adminId,
    });
    notificationsSent.push("Admin de cancha notificado");
  }

  // 5. Notificar a todos los postulantes aceptados
  const applications =
    await MatchApplicationsDatasource.getByChallengeId(challengeId);
  const acceptedApplications = applications.filter(
    (a) => a.status === MatchStatus.ACCEPTED,
  );

  for (const app of acceptedApplications) {
    await NotificationsDatasource.create({
      type: "CHALLENGE_CONFIRMED",
      entity: "reto",
      entityId: challengeId,
      title: "¡Reto confirmado!",
      body: `El organizador ha confirmado el reto. ¡Prepárate para jugar el ${reservation.date}!`,
      userId: app.userId,
    });
    notificationsSent.push(`Postulante ${app.userId} notificado`);
  }

  return {
    challenge: updatedChallenge,
    reservation: updatedReservation,
    notificationsSent,
  };
}

// ============================================
// Export all functions
// ============================================

export const ChallengesService = {
  getChallengeFeed,
  getAdminChallengeFeed,
  getChallengeDetail,
  getMyChallenges,
  createChallenge,
  updateChallengeStatus,
  updateConfirmedPlayers,
  confirmChallenge,
  getSports,
  getCourts,
  getDefaultExpiration,
};
