/**
 * Applications Service
 * Funciones SOLO para Postulaciones a Retos
 *
 * POSTULACIÓN: Cuando un usuario aplica a un reto → tabla `reto_postulaciones`
 * Estados: PENDIENTE / ACEPTADA / RECHAZADA / CANCELADA
 */

import { ChallengesDatasource } from "@/datasources/supabase/challenges.datasource";
import { MatchApplicationsDatasource } from "@/datasources/supabase/match_applications.datasource";
import { ReservationsDatasource } from "@/datasources/supabase/reservations.datasource";
import { UsersDatasource } from "@/datasources/supabase/users.datasource";
import { CourtsDatasource } from "@/datasources/supabase/courts.datasource";

import { ChallengeStatus } from "@/types/enums/ChallengeStatus";
import { MatchStatus } from "@/types/enums/ProposalStatus";

import {
  canUserApply,
  canAcceptApplication,
  getStatusAfterAccept,
} from "../shared/rules";
import { mapToApplicationVM } from "../shared/mappers";
import type { ApplicationVM, ApplyToChallengeInput } from "../shared/types";

import {
  notifyApplicationAccepted,
  notifyApplicationRejected,
  notifyApplicationCancelled,
  notifyNewApplication,
} from "../services/notifications.service";

// ============================================
// Postularse a un Reto
// ============================================

/**
 * Crea una postulación a un reto
 *
 * @param input - challengeId, userId, playersCount
 * @returns La postulación creada
 *
 * NOTA: El campo playersCount (cantidad de jugadores) debería guardarse en BD
 * Si no existe rtp_cantidad_jugadores, documentar como faltante
 */
export async function applyToChallenge(
  input: ApplyToChallengeInput,
): Promise<ApplicationVM> {
  const { challengeId, userId, playersCount } = input;

  // 1. Obtener reto
  const challenge = await ChallengesDatasource.getById(challengeId);

  // 2. Obtener reserva para conocer al organizador
  const allReservations = await ReservationsDatasource.getAll();
  const reservation = allReservations.find(
    (r) => r.challengeId === challengeId,
  );

  if (!reservation) {
    throw new Error("Reserva no encontrada");
  }

  // 3. Verificar postulación existente
  const existingApplication =
    await MatchApplicationsDatasource.getByChallengeAndUserId(
      challengeId,
      userId,
    );

  // 4. Contar postulaciones aceptadas
  const applications =
    await MatchApplicationsDatasource.getByChallengeId(challengeId);
  const confirmedCount = applications.filter(
    (a) => a.status === MatchStatus.ACCEPTED,
  ).length;

  // 5. Validar
  const validation = canUserApply({
    challenge,
    userId,
    organizerId: reservation.bookerId,
    existingApplication,
    confirmedCount,
    playersCount,
  });

  if (!validation.canApply) {
    throw new Error(validation.reason || "No se puede postular");
  }

  // 6. Crear postulación
  // TODO: Si existe rtp_cantidad_jugadores en BD, incluir playersCount
  const application = await MatchApplicationsDatasource.create({
    status: MatchStatus.PENDING,
    userId,
    challengeId,
    // playersCount, // Descomentar cuando exista el campo
  });

  // 7. Notificar al organizador
  try {
    const applicant = await UsersDatasource.getById(userId);
    const court = await CourtsDatasource.getById(reservation.courtId);
    await notifyNewApplication({
      organizerUserId: reservation.bookerId,
      applicationId: application.id,
      applicantName:
        `${applicant.firstName} ${applicant.lastName || ""}`.trim(),
      courtName: court.name,
    });
  } catch (notifyError) {
    console.error(
      "[ApplicationsService.apply] Notification failed:",
      notifyError,
    );
  }

  // 8. Retornar como VM
  const user = await UsersDatasource.getById(userId);
  return mapToApplicationVM(application, user);
}

// ============================================
// Cancelar Postulación
// ============================================

/**
 * Cancela la postulación propia del usuario
 */
export async function cancelApplication(
  applicationId: number,
  currentUserId: number,
): Promise<ApplicationVM> {
  // 1. Obtener postulación
  const application = await MatchApplicationsDatasource.getById(applicationId);

  // 2. Verificar que es del usuario
  if (application.userId !== currentUserId) {
    throw new Error("No tienes permiso para cancelar esta postulación");
  }

  // 3. Verificar estado válido
  if (
    application.status === MatchStatus.CANCELLED ||
    application.status === MatchStatus.REJECTED
  ) {
    throw new Error("Esta postulación ya no está activa");
  }

  // 4. Actualizar a cancelada
  const updatedApplication = await MatchApplicationsDatasource.updateStatus(
    applicationId,
    MatchStatus.CANCELLED,
  );

  // 5. Notificar al organizador
  try {
    const allReservations = await ReservationsDatasource.getAll();
    const reservation = allReservations.find(
      (r) => r.challengeId === application.challengeId,
    );
    if (reservation) {
      const applicant = await UsersDatasource.getById(currentUserId);
      const court = await CourtsDatasource.getById(reservation.courtId);
      await notifyApplicationCancelled({
        organizerUserId: reservation.bookerId,
        applicationId,
        applicantName:
          `${applicant.firstName} ${applicant.lastName || ""}`.trim(),
        courtName: court.name,
      });
    }
  } catch (notifyError) {
    console.error(
      "[ApplicationsService.cancel] Notification failed:",
      notifyError,
    );
  }

  const user = await UsersDatasource.getById(application.userId);
  return mapToApplicationVM(updatedApplication, user);
}

// ============================================
// Aceptar Postulación (Organizador)
// ============================================

interface AcceptApplicationResult {
  application: ApplicationVM;
  challengeStatus: ChallengeStatus;
}

/**
 * Acepta una postulación (solo organizador)
 */
export async function acceptApplication(
  applicationId: number,
  currentUserId: number,
): Promise<AcceptApplicationResult> {
  // 1. Obtener postulación
  const application = await MatchApplicationsDatasource.getById(applicationId);

  // 2. Obtener reto
  const challenge = await ChallengesDatasource.getById(application.challengeId);

  // 3. Verificar que es organizador
  const allReservations = await ReservationsDatasource.getAll();
  const reservation = allReservations.find(
    (r) => r.challengeId === application.challengeId,
  );

  if (!reservation || reservation.bookerId !== currentUserId) {
    throw new Error("Solo el organizador puede aceptar postulaciones");
  }

  // 4. Contar aceptados actuales
  const applications = await MatchApplicationsDatasource.getByChallengeId(
    application.challengeId,
  );
  const confirmedCount = applications.filter(
    (a) => a.status === MatchStatus.ACCEPTED,
  ).length;

  // 5. Validar
  const validation = canAcceptApplication({
    challenge,
    application,
    confirmedCount,
    // playersCount: application.playersCount, // Cuando exista
  });

  if (!validation.canAccept) {
    throw new Error(
      validation.reason || "No se puede aceptar esta postulación",
    );
  }

  // 6. Aceptar
  const updatedApplication = await MatchApplicationsDatasource.updateStatus(
    applicationId,
    MatchStatus.ACCEPTED,
  );

  // 7. Verificar si el reto debe pasar a FULL
  const newStatus = getStatusAfterAccept(challenge.maxPlayers, confirmedCount);
  if (
    newStatus === ChallengeStatus.FULL &&
    challenge.status !== ChallengeStatus.FULL
  ) {
    await ChallengesDatasource.update(challenge.id, {
      status: ChallengeStatus.FULL,
    });
  }

  // 8. Notificar al postulante
  try {
    const organizer = await UsersDatasource.getById(currentUserId);
    const court = await CourtsDatasource.getById(reservation.courtId);
    await notifyApplicationAccepted({
      applicantUserId: application.userId,
      applicationId,
      organizerName:
        `${organizer.firstName} ${organizer.lastName || ""}`.trim(),
      courtName: court.name,
    });
  } catch (notifyError) {
    console.error(
      "[ApplicationsService.accept] Notification failed:",
      notifyError,
    );
  }

  const user = await UsersDatasource.getById(application.userId);
  return {
    application: mapToApplicationVM(updatedApplication, user),
    challengeStatus: newStatus,
  };
}

// ============================================
// Rechazar Postulación (Organizador)
// ============================================

/**
 * Rechaza una postulación (solo organizador)
 */
export async function rejectApplication(
  applicationId: number,
  currentUserId: number,
): Promise<ApplicationVM> {
  // 1. Obtener postulación
  const application = await MatchApplicationsDatasource.getById(applicationId);

  // 2. Verificar que es organizador
  const allReservations = await ReservationsDatasource.getAll();
  const reservation = allReservations.find(
    (r) => r.challengeId === application.challengeId,
  );

  if (!reservation || reservation.bookerId !== currentUserId) {
    throw new Error("Solo el organizador puede rechazar postulaciones");
  }

  // 3. Verificar estado
  if (application.status !== MatchStatus.PENDING) {
    throw new Error("Solo se pueden rechazar postulaciones pendientes");
  }

  // 4. Rechazar
  const updatedApplication = await MatchApplicationsDatasource.updateStatus(
    applicationId,
    MatchStatus.REJECTED,
  );

  // 5. Notificar al postulante
  try {
    const organizer = await UsersDatasource.getById(currentUserId);
    const court = await CourtsDatasource.getById(reservation.courtId);
    await notifyApplicationRejected({
      applicantUserId: application.userId,
      applicationId,
      organizerName:
        `${organizer.firstName} ${organizer.lastName || ""}`.trim(),
      courtName: court.name,
    });
  } catch (notifyError) {
    console.error(
      "[ApplicationsService.reject] Notification failed:",
      notifyError,
    );
  }

  const user = await UsersDatasource.getById(application.userId);
  return mapToApplicationVM(updatedApplication, user);
}

// ============================================
// Obtener Postulaciones de un Reto
// ============================================

/**
 * Obtiene las postulaciones de un reto específico
 */
export async function getApplicationsByChallenge(
  challengeId: number,
): Promise<ApplicationVM[]> {
  const applications =
    await MatchApplicationsDatasource.getByChallengeId(challengeId);

  const applicationsWithUsers = await Promise.all(
    applications.map(async (app) => {
      const user = await UsersDatasource.getById(app.userId);
      return mapToApplicationVM(app, user);
    }),
  );

  return applicationsWithUsers;
}

// ============================================
// Obtener Postulación de Usuario
// ============================================

/**
 * Obtiene la postulación de un usuario para un reto específico
 */
export async function getUserApplicationForChallenge(
  challengeId: number,
  userId: number,
): Promise<ApplicationVM | null> {
  const application = await MatchApplicationsDatasource.getByChallengeAndUserId(
    challengeId,
    userId,
  );

  if (!application) return null;

  const user = await UsersDatasource.getById(userId);
  return mapToApplicationVM(application, user);
}

// ============================================
// Export all functions
// ============================================

export const ApplicationsService = {
  applyToChallenge,
  cancelApplication,
  acceptApplication,
  rejectApplication,
  getApplicationsByChallenge,
  getUserApplicationForChallenge,
};
