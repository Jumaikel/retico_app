/**
 * Proposals Service
 * Centralized business logic for proposals/challenges
 * No direct Supabase calls from screens/hooks - use this service
 */

import { ChallengesDatasource } from "@/datasources/supabase/challenges.datasource";
import { MatchApplicationsDatasource } from "@/datasources/supabase/match_applications.datasource";
import { ReservationsDatasource } from "@/datasources/supabase/reservations.datasource";
import { CourtsDatasource } from "@/datasources/supabase/courts.datasource";
import { SportsDatasource } from "@/datasources/supabase/sports.datasource";
import { UsersDatasource } from "@/datasources/supabase/users.datasource";
import { PlayerRatingsDatasource } from "@/datasources/supabase/player_ratings.datasource";

import { ChallengeStatus } from "@/types/enums/ChallengeStatus";
import { MatchStatus } from "@/types/enums/ProposalStatus";
import { ReservationStatus } from "@/types/enums/ReservationStatus";
import { YesNo } from "@/types/enums/UserRole";

import type { Challenge } from "@/types/entities/challenge.entity";
import type { Reservation } from "@/types/entities/reservation.entity";
import type { Court } from "@/types/entities/court.entity";
import type { Sport } from "@/types/entities/sport.entity";
import type { MatchApplication } from "@/types/entities/match_application.entity";

import {
  mapToProposalVM,
  mapToProposalListItem,
  type ProposalVM,
  type ProposalListItemVM,
} from "../utils/proposalMappers";

import {
  canUserApply,
  canAcceptApplication,
  canUpdateChallengeStatus,
  getStatusAfterAccept,
  calculateDefaultExpiration,
} from "../utils/proposalRules";

import type { CreateProposalInput, ProposalFilters } from "../schemas";

import {
  notifyApplicationAccepted,
  notifyApplicationRejected,
  notifyApplicationCancelled,
  notifyNewApplication,
} from "./notifications.service";

import { type Coordinates, addDistanceToItems } from "../utils/geo";

// ============================================
// Types
// ============================================

export interface ProposalsListResult {
  proposals: ProposalListItemVM[];
  total: number;
  page?: number;
  pageSize?: number;
  hasMore?: boolean;
}

export interface ProposalDetailResult {
  proposal: ProposalVM;
  userApplication: MatchApplication | null;
}

export interface CreateProposalResult {
  challengeId: number;
  reservationId: number;
}

export interface PaginationParams {
  page?: number;
  pageSize?: number;
}

export interface GeoFilterParams {
  userLocation?: Coordinates;
  radiusKm?: number;
}

// ============================================
// Service
// ============================================

export const ProposalsService = {
  /**
   * Get list of proposals with filters, pagination, and geo filtering
   */
  async getList(
    filters: ProposalFilters,
    currentUserId?: number,
    pagination?: PaginationParams,
    geoFilter?: GeoFilterParams,
  ): Promise<ProposalsListResult> {
    const page = pagination?.page ?? 1;
    const pageSize = pagination?.pageSize ?? 20;

    // 1. Get challenges based on filter
    let challenges: Challenge[];

    if (filters.status === "my_proposals") {
      if (!currentUserId) return { proposals: [], total: 0 };
      // Get reservations where user is booker, then get linked challenges
      const userReservations =
        await ReservationsDatasource.getByBookerId(currentUserId);
      const challengeIds = userReservations
        .filter((r) => r.challengeId)
        .map((r) => r.challengeId as number);

      if (challengeIds.length === 0) {
        return { proposals: [], total: 0 };
      }

      // Get those specific challenges
      challenges = await Promise.all(
        challengeIds.map((id) => ChallengesDatasource.getById(id)),
      );
    } else if (filters.status === "applied") {
      if (!currentUserId) return { proposals: [], total: 0 };
      // Get user's applications, then get those challenges
      const userApplications =
        await MatchApplicationsDatasource.getByUserId(currentUserId);
      const challengeIds = [
        ...new Set(userApplications.map((a) => a.challengeId)),
      ];

      if (challengeIds.length === 0) {
        return { proposals: [], total: 0 };
      }

      challenges = await Promise.all(
        challengeIds.map((id) => ChallengesDatasource.getById(id)),
      );
    } else if (filters.status === "open") {
      // Get only open challenges (not expired)
      challenges = await ChallengesDatasource.getOpen();
    } else {
      // Get all challenges
      challenges = await ChallengesDatasource.getAll();
    }

    // Filter out expired OPEN challenges (mark them visually but include in list)
    // We include all to show expired state in UI

    // 2. Get linked reservations for all challenges
    const allReservations = await ReservationsDatasource.getAll();
    const reservationsByChallenge = new Map<number, Reservation>();
    for (const r of allReservations) {
      if (r.challengeId) {
        reservationsByChallenge.set(r.challengeId, r);
      }
    }

    // 3. Filter challenges that have linked reservations
    const validChallenges = challenges.filter((c) =>
      reservationsByChallenge.has(c.id),
    );

    // 4. Get unique court IDs and sport IDs needed
    const courtIds = [
      ...new Set(
        validChallenges.map((c) => reservationsByChallenge.get(c.id)!.courtId),
      ),
    ];

    // 5. Get courts and sports
    const courts = await Promise.all(
      courtIds.map((id) => CourtsDatasource.getById(id)),
    );
    const courtsMap = new Map(courts.map((c) => [c.id, c]));

    const sportIds = [...new Set(courts.map((c) => c.sportId))];
    const sports = await Promise.all(
      sportIds.map((id) => SportsDatasource.getById(id)),
    );
    const sportsMap = new Map(sports.map((s) => [s.id, s]));

    // Apply sport filter if provided
    let filteredChallenges = validChallenges;
    if (filters.sportId) {
      filteredChallenges = validChallenges.filter((c) => {
        const res = reservationsByChallenge.get(c.id)!;
        const court = courtsMap.get(res.courtId);
        return court?.sportId === filters.sportId;
      });
    }

    // 6. Get organizers (bookers)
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

    // 7. Get application counts per challenge
    const allApplications = await MatchApplicationsDatasource.getAll();
    const confirmedCountMap = new Map<number, number>();
    for (const app of allApplications) {
      if (app.status === MatchStatus.ACCEPTED) {
        const current = confirmedCountMap.get(app.challengeId) || 0;
        confirmedCountMap.set(app.challengeId, current + 1);
      }
    }

    // 8. Map to list items (include court coordinates for geo filtering)
    let proposals: (ProposalListItemVM & {
      courtLat?: number;
      courtLng?: number;
    })[] = filteredChallenges.map((challenge) => {
      const reservation = reservationsByChallenge.get(challenge.id)!;
      const court = courtsMap.get(reservation.courtId)!;
      const sport = sportsMap.get(court.sportId)!;
      const organizer = organizersMap.get(reservation.bookerId)!;
      const confirmedCount = confirmedCountMap.get(challenge.id) || 0;

      return {
        ...mapToProposalListItem({
          challenge,
          reservation,
          court: { name: court.name, address: court.address },
          sport: { name: sport.name },
          organizer: {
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

    // 9. Apply geo filter if provided
    if (geoFilter?.userLocation && geoFilter?.radiusKm) {
      const withCoords = proposals.filter(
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
      proposals = withDistance
        .filter((p) => p.distance <= geoFilter.radiusKm!)
        .map(({ latitude, longitude, distance, ...rest }) => ({
          ...rest,
          distance,
        })) as typeof proposals;
    }

    // 10. Sort by date (nearest first), then by expired status (non-expired first)
    proposals.sort((a, b) => {
      // Non-expired first
      if (a.isExpired !== b.isExpired) {
        return a.isExpired ? 1 : -1;
      }
      // Then by date
      return new Date(a.date).getTime() - new Date(b.date).getTime();
    });

    // 11. Apply pagination
    const total = proposals.length;
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedProposals = proposals.slice(startIndex, endIndex);
    const hasMore = endIndex < total;

    // Remove internal coords before returning
    const cleanProposals: ProposalListItemVM[] = paginatedProposals.map(
      ({ courtLat, courtLng, ...rest }) => rest as ProposalListItemVM,
    );

    return {
      proposals: cleanProposals,
      total,
      page,
      pageSize,
      hasMore,
    };
  },

  /**
   * Get single proposal detail
   */
  async getDetail(
    challengeId: number,
    currentUserId?: number,
  ): Promise<ProposalDetailResult> {
    // 1. Get challenge
    const challenge = await ChallengesDatasource.getById(challengeId);

    // 2. Get linked reservation
    const allReservations = await ReservationsDatasource.getAll();
    const reservation = allReservations.find(
      (r) => r.challengeId === challengeId,
    );

    if (!reservation) {
      throw new Error("Reserva no encontrada para este reto");
    }

    // 3. Get court and sport
    const court = await CourtsDatasource.getById(reservation.courtId);
    const sport = await SportsDatasource.getById(court.sportId);

    // 4. Get organizer
    const organizer = await UsersDatasource.getById(reservation.bookerId);

    // 5. Get all applications with users and ratings
    const applications =
      await MatchApplicationsDatasource.getByChallengeId(challengeId);

    const applicationsWithUsersAndRatings = await Promise.all(
      applications.map(async (app) => {
        const user = await UsersDatasource.getById(app.userId);
        const ratings = await PlayerRatingsDatasource.getByUserId(app.userId);
        const averageRating =
          ratings.length > 0
            ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length
            : null;

        // Obtener la calificación que el usuario actual le dio a este participante
        const myRatingRecord = currentUserId
          ? ratings.find((r) => r.ratedById === currentUserId)
          : null;
        const myRating = myRatingRecord ? myRatingRecord.rating : null;

        return {
          application: app,
          user,
          rating: averageRating,
          myRating: myRating,
        };
      }),
    );

    // 6. Get current user's application (if any)
    const userApplication = currentUserId
      ? await MatchApplicationsDatasource.getByChallengeAndUserId(
          challengeId,
          currentUserId,
        )
      : null;

    // 7. Map to VM
    const proposal = mapToProposalVM({
      challenge,
      reservation,
      court,
      sport,
      organizer,
      applications: applicationsWithUsersAndRatings,
    });

    return { proposal, userApplication };
  },

  /**
   * Create a new proposal (challenge + reservation) with rollback on failure
   *
   * Atomicity strategy: If any step fails, we attempt to rollback previous steps.
   * Note: For true atomicity, consider using a Supabase RPC function with a transaction.
   */
  async create(
    input: CreateProposalInput,
    currentUserId: number,
  ): Promise<CreateProposalResult> {
    let challenge: Challenge | null = null;
    let reservation: Reservation | null = null;

    try {
      // 1. Create the challenge first
      challenge = await ChallengesDatasource.create({
        status: ChallengeStatus.OPEN,
        maxPlayers: input.maxPlayers,
        confirmedPlayers: 0,
        expiresAt: input.expiresAt,
        message: input.message || "",
      });

      // 2. Create the linked reservation
      try {
        reservation = await ReservationsDatasource.create({
          date: input.date,
          startTime: input.startTime,
          endTime: input.endTime,
          status: ReservationStatus.PENDING,
          pricePerHour: input.pricePerHour,
          needsOpponent: YesNo.YES,
          bookerId: currentUserId,
          courtId: input.courtId,
          challengeId: challenge.id,
        });
      } catch (reservationError) {
        // Rollback: delete the challenge we just created
        console.error(
          "[ProposalsService.create] Reservation failed, rolling back challenge:",
          reservationError,
        );
        await this.safeDelete("challenge", challenge.id);
        throw new Error(
          "Error al crear la reserva. Por favor intenta de nuevo.",
        );
      }

      return {
        challengeId: challenge.id,
        reservationId: reservation.id,
      };
    } catch (error) {
      // If we get here and have partial state, try to clean up
      if (challenge && !reservation) {
        await this.safeDelete("challenge", challenge.id);
      }
      throw error;
    }
  },

  /**
   * Safe delete helper - attempts deletion and logs errors without throwing
   */
  async safeDelete(
    entity: "challenge" | "reservation",
    id: number,
  ): Promise<void> {
    try {
      if (entity === "challenge") {
        await ChallengesDatasource.delete(id);
        console.log(`[ProposalsService] Rolled back challenge ${id}`);
      } else if (entity === "reservation") {
        await ReservationsDatasource.delete(id);
        console.log(`[ProposalsService] Rolled back reservation ${id}`);
      }
    } catch (deleteError) {
      // Log but don't throw - we're already in error recovery
      console.error(
        `[ProposalsService] Failed to rollback ${entity} ${id}:`,
        deleteError,
      );
    }
  },

  /**
   * Apply to a proposal
   */
  async apply(
    challengeId: number,
    currentUserId: number,
  ): Promise<MatchApplication> {
    // 1. Get challenge
    const challenge = await ChallengesDatasource.getById(challengeId);

    // 2. Get organizer (from reservation)
    const allReservations = await ReservationsDatasource.getAll();
    const reservation = allReservations.find(
      (r) => r.challengeId === challengeId,
    );

    if (!reservation) {
      throw new Error("Reserva no encontrada");
    }

    // 3. Get existing application
    const existingApplication =
      await MatchApplicationsDatasource.getByChallengeAndUserId(
        challengeId,
        currentUserId,
      );

    // 4. Get confirmed count
    const applications =
      await MatchApplicationsDatasource.getByChallengeId(challengeId);
    const confirmedCount = applications.filter(
      (a) => a.status === MatchStatus.ACCEPTED,
    ).length;

    // 5. Validate
    const validation = canUserApply({
      challenge,
      userId: currentUserId,
      organizerId: reservation.bookerId,
      existingApplication,
      confirmedCount,
    });

    if (!validation.canApply) {
      throw new Error(validation.reason || "No se puede postular");
    }

    // 6. Create application
    const application = await MatchApplicationsDatasource.create({
      status: MatchStatus.PENDING,
      userId: currentUserId,
      challengeId,
    });

    // 7. Notify the organizer about the new application
    try {
      const applicant = await UsersDatasource.getById(currentUserId);
      const court = await CourtsDatasource.getById(reservation.courtId);
      await notifyNewApplication({
        organizerUserId: reservation.bookerId,
        applicationId: application.id,
        applicantName:
          `${applicant.firstName} ${applicant.lastName || ""}`.trim(),
        courtName: court.name,
      });
    } catch (notifyError) {
      // Don't fail the application if notification fails
      console.error(
        "[ProposalsService.apply] Notification failed:",
        notifyError,
      );
    }

    return application;
  },

  /**
   * Cancel own application
   */
  async cancelApplication(
    challengeId: number,
    currentUserId: number,
  ): Promise<MatchApplication> {
    // Get existing application
    const application =
      await MatchApplicationsDatasource.getByChallengeAndUserId(
        challengeId,
        currentUserId,
      );

    if (!application) {
      throw new Error("No tienes una postulación en este reto");
    }

    if (
      application.status === MatchStatus.CANCELLED ||
      application.status === MatchStatus.REJECTED
    ) {
      throw new Error("Esta postulación ya no está activa");
    }

    // Check if was accepted (to decrement counter)
    const wasAccepted = application.status === MatchStatus.ACCEPTED;

    // Update to cancelled
    const updatedApplication = await MatchApplicationsDatasource.updateStatus(
      application.id,
      MatchStatus.CANCELLED,
    );

    // If was accepted, decrement confirmed players count
    if (wasAccepted) {
      const challenge = await ChallengesDatasource.getById(challengeId);
      const currentConfirmed = challenge.confirmedPlayers || 0;
      const newConfirmedCount = Math.max(0, currentConfirmed - 1);
      
      await ChallengesDatasource.update(challengeId, {
        confirmedPlayers: newConfirmedCount,
      });

      // If was FULL, might need to reopen
      if (challenge.status === ChallengeStatus.FULL) {
        await ChallengesDatasource.update(challengeId, {
          status: ChallengeStatus.OPEN,
        });
      }
    }

    // Notify the organizer about the cancellation
    try {
      const allReservations = await ReservationsDatasource.getAll();
      const reservation = allReservations.find(
        (r) => r.challengeId === challengeId,
      );
      if (reservation) {
        const applicant = await UsersDatasource.getById(currentUserId);
        const court = await CourtsDatasource.getById(reservation.courtId);
        await notifyApplicationCancelled({
          organizerUserId: reservation.bookerId,
          applicationId: application.id,
          applicantName:
            `${applicant.firstName} ${applicant.lastName || ""}`.trim(),
          courtName: court.name,
        });
      }
    } catch (notifyError) {
      console.error(
        "[ProposalsService.cancelApplication] Notification failed:",
        notifyError,
      );
    }

    return updatedApplication;
  },

  /**
   * Accept an application (organizer only)
   */
  async acceptApplication(
    applicationId: number,
    currentUserId: number,
  ): Promise<{
    application: MatchApplication;
    challengeStatus: ChallengeStatus;
  }> {
    // 1. Get application
    const application =
      await MatchApplicationsDatasource.getById(applicationId);

    // 2. Get challenge
    const challenge = await ChallengesDatasource.getById(
      application.challengeId,
    );

    // 3. Verify organizer
    const allReservations = await ReservationsDatasource.getAll();
    const reservation = allReservations.find(
      (r) => r.challengeId === application.challengeId,
    );

    if (!reservation || reservation.bookerId !== currentUserId) {
      throw new Error("Solo el organizador puede aceptar postulaciones");
    }

    // 4. Get confirmed count
    const applications = await MatchApplicationsDatasource.getByChallengeId(
      application.challengeId,
    );
    const confirmedCount = applications.filter(
      (a) => a.status === MatchStatus.ACCEPTED,
    ).length;

    // 5. Validate
    const validation = canAcceptApplication({
      challenge,
      application,
      confirmedCount,
    });

    if (!validation.canAccept) {
      throw new Error(
        validation.reason || "No se puede aceptar esta postulación",
      );
    }

    // 6. Accept the application
    const updatedApplication = await MatchApplicationsDatasource.updateStatus(
      applicationId,
      MatchStatus.ACCEPTED,
    );

    // 7. Update confirmed players count in challenge
    const newConfirmedCount = confirmedCount + 1;
    await ChallengesDatasource.update(challenge.id, {
      confirmedPlayers: newConfirmedCount,
    });

    // 8. Check if challenge should transition to FULL
    const newStatus = getStatusAfterAccept(
      challenge.maxPlayers,
      newConfirmedCount,
    );

    if (
      newStatus === ChallengeStatus.FULL &&
      challenge.status !== ChallengeStatus.FULL
    ) {
      await ChallengesDatasource.update(challenge.id, {
        status: ChallengeStatus.FULL,
      });
    }

    // 9. Notify the applicant
    try {
      const organizer = await UsersDatasource.getById(currentUserId);
      const court = await CourtsDatasource.getById(reservation.courtId);
      await notifyApplicationAccepted({
        applicantUserId: application.userId,
        applicationId: application.id,
        organizerName:
          `${organizer.firstName} ${organizer.lastName || ""}`.trim(),
        courtName: court.name,
      });
    } catch (notifyError) {
      console.error(
        "[ProposalsService.acceptApplication] Notification failed:",
        notifyError,
      );
    }

    return { application: updatedApplication, challengeStatus: newStatus };
  },

  /**
   * Reject an application (organizer only)
   */
  async rejectApplication(
    applicationId: number,
    currentUserId: number,
  ): Promise<MatchApplication> {
    // 1. Get application
    const application =
      await MatchApplicationsDatasource.getById(applicationId);

    // 2. Verify organizer
    const allReservations = await ReservationsDatasource.getAll();
    const reservation = allReservations.find(
      (r) => r.challengeId === application.challengeId,
    );

    if (!reservation || reservation.bookerId !== currentUserId) {
      throw new Error("Solo el organizador puede rechazar postulaciones");
    }

    if (application.status !== MatchStatus.PENDING) {
      throw new Error("Solo se pueden rechazar postulaciones pendientes");
    }

    // 3. Reject
    const updatedApplication = await MatchApplicationsDatasource.updateStatus(
      applicationId,
      MatchStatus.REJECTED,
    );

    // 4. Notify the applicant
    try {
      const organizer = await UsersDatasource.getById(currentUserId);
      const court = await CourtsDatasource.getById(reservation.courtId);
      await notifyApplicationRejected({
        applicantUserId: application.userId,
        applicationId: application.id,
        organizerName:
          `${organizer.firstName} ${organizer.lastName || ""}`.trim(),
        courtName: court.name,
      });
    } catch (notifyError) {
      console.error(
        "[ProposalsService.rejectApplication] Notification failed:",
        notifyError,
      );
    }

    return updatedApplication;
  },

  /**
   * Revert a confirmed application back to pending (organizer only)
   */
  async revertApplicationToPending(
    applicationId: number,
    currentUserId: number,
  ): Promise<{
    application: MatchApplication;
    challengeStatus: ChallengeStatus;
  }> {
    // 1. Get application
    const application =
      await MatchApplicationsDatasource.getById(applicationId);

    // 2. Get challenge
    const challenge = await ChallengesDatasource.getById(
      application.challengeId,
    );

    // 3. Verify organizer
    const allReservations = await ReservationsDatasource.getAll();
    const reservation = allReservations.find(
      (r) => r.challengeId === application.challengeId,
    );

    if (!reservation || reservation.bookerId !== currentUserId) {
      throw new Error(
        "Solo el organizador puede revertir confirmaciones",
      );
    }

    if (application.status !== MatchStatus.ACCEPTED) {
      throw new Error("Solo se pueden revertir postulaciones confirmadas");
    }

    // 4. Revert to pending
    const updatedApplication = await MatchApplicationsDatasource.updateStatus(
      applicationId,
      MatchStatus.PENDING,
    );

    // 5. Update confirmed players count in challenge
    const applications = await MatchApplicationsDatasource.getByChallengeId(
      application.challengeId,
    );
    const confirmedCount = applications.filter(
      (a) => a.status === MatchStatus.ACCEPTED,
    ).length;

    await ChallengesDatasource.update(challenge.id, {
      confirmedPlayers: confirmedCount,
    });

    // 6. If challenge was FULL, revert to OPEN
    let newStatus: ChallengeStatus = challenge.status || ChallengeStatus.OPEN;
    if (
      challenge.status === ChallengeStatus.FULL &&
      confirmedCount < challenge.maxPlayers
    ) {
      newStatus = ChallengeStatus.OPEN;
      await ChallengesDatasource.update(challenge.id, {
        status: ChallengeStatus.OPEN,
      });
    }

    return { application: updatedApplication, challengeStatus: newStatus };
  },

  /**
   * Update challenge status (confirm/cancel - organizer only)
   */
  async updateChallengeStatus(
    challengeId: number,
    newStatus: ChallengeStatus,
    currentUserId: number,
  ): Promise<Challenge> {
    // 1. Get challenge
    const challenge = await ChallengesDatasource.getById(challengeId);

    // 2. Verify organizer
    const allReservations = await ReservationsDatasource.getAll();
    const reservation = allReservations.find(
      (r) => r.challengeId === challengeId,
    );

    if (!reservation || reservation.bookerId !== currentUserId) {
      throw new Error("Solo el organizador puede modificar el reto");
    }

    // 3. Validate transition
    const validation = canUpdateChallengeStatus({
      userId: currentUserId,
      organizerId: reservation.bookerId,
      currentStatus: challenge.status || null,
      newStatus,
    });

    if (!validation.canUpdate) {
      throw new Error(validation.reason || "Transición no permitida");
    }

    // 4. Update
    return ChallengesDatasource.update(challengeId, { status: newStatus });
  },

  /**
   * Get sports list (for filters)
   */
  async getSports(): Promise<Sport[]> {
    return SportsDatasource.getAll();
  },

  /**
   * Get courts (for create screen)
   */
  async getCourts(): Promise<Court[]> {
    return CourtsDatasource.getAll();
  },

  /**
   * Calculate default expiration for a new proposal
   */
  getDefaultExpiration(date: string, startTime: string): string {
    return calculateDefaultExpiration(date, startTime);
  },
};
