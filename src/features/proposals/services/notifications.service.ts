/**
 * Notifications Service for Proposals
 * Handles creating notifications when application status changes
 */

import { NotificationsDatasource } from "@/datasources/supabase/notifications.datasource";
import type { Notification } from "@/types/entities/notification.entity";

// Notification types for proposals
export const NOTIFICATION_TYPES = {
  APPLICATION_ACCEPTED: "APPLICATION_ACCEPTED",
  APPLICATION_REJECTED: "APPLICATION_REJECTED",
  APPLICATION_CANCELLED: "APPLICATION_CANCELLED",
  NEW_APPLICATION: "NEW_APPLICATION",
} as const;

export type ProposalNotificationType =
  (typeof NOTIFICATION_TYPES)[keyof typeof NOTIFICATION_TYPES];

interface NotifyApplicationStatusParams {
  userId: number; // User to notify
  applicationId: number;
  challengeId: number;
  type: ProposalNotificationType;
  organizerName?: string;
  courtName?: string;
  applicantName?: string;
}

/**
 * Creates a notification when application status changes
 */
export async function notifyApplicationStatusChanged(
  params: NotifyApplicationStatusParams,
): Promise<Notification> {
  const { userId, applicationId, challengeId, type, organizerName, courtName, applicantName } =
    params;

  const { title, body } = getNotificationContent(type, {
    organizerName,
    courtName,
    applicantName,
  });

  const notification = await NotificationsDatasource.create({
    type,
    entity: "reto_postulaciones",
    entityId: applicationId,
    title,
    body,
    userId,
    createdAt: new Date().toISOString(),
    readAt: null,
  });

  return notification;
}

/**
 * Get notification title and body based on type
 */
function getNotificationContent(
  type: ProposalNotificationType,
  context: {
    organizerName?: string;
    courtName?: string;
    applicantName?: string;
  },
): { title: string; body: string } {
  const { organizerName, courtName, applicantName } = context;

  switch (type) {
    case NOTIFICATION_TYPES.APPLICATION_ACCEPTED:
      return {
        title: "¡Postulación aceptada!",
        body: `${organizerName || "El organizador"} aceptó tu postulación${courtName ? ` para jugar en ${courtName}` : ""}. ¡Prepárate para el partido!`,
      };

    case NOTIFICATION_TYPES.APPLICATION_REJECTED:
      return {
        title: "Postulación rechazada",
        body: `${organizerName || "El organizador"} rechazó tu postulación${courtName ? ` para ${courtName}` : ""}. Sigue buscando otros partidos.`,
      };

    case NOTIFICATION_TYPES.APPLICATION_CANCELLED:
      return {
        title: "Postulación cancelada",
        body: `${applicantName || "Un jugador"} canceló su postulación${courtName ? ` para ${courtName}` : ""}.`,
      };

    case NOTIFICATION_TYPES.NEW_APPLICATION:
      return {
        title: "Nueva postulación",
        body: `${applicantName || "Un jugador"} quiere unirse a tu partido${courtName ? ` en ${courtName}` : ""}.`,
      };

    default:
      return {
        title: "Actualización de postulación",
        body: "El estado de tu postulación ha cambiado.",
      };
  }
}

/**
 * Notify applicant when their application is accepted
 */
export async function notifyApplicationAccepted(params: {
  applicantUserId: number;
  applicationId: number;
  challengeId: number;
  organizerName: string;
  courtName?: string;
}): Promise<Notification> {
  return notifyApplicationStatusChanged({
    userId: params.applicantUserId,
    applicationId: params.applicationId,
    challengeId: params.challengeId,
    type: NOTIFICATION_TYPES.APPLICATION_ACCEPTED,
    organizerName: params.organizerName,
    courtName: params.courtName,
  });
}

/**
 * Notify applicant when their application is rejected
 */
export async function notifyApplicationRejected(params: {
  applicantUserId: number;
  applicationId: number;
  challengeId: number;
  organizerName: string;
  courtName?: string;
}): Promise<Notification> {
  return notifyApplicationStatusChanged({
    userId: params.applicantUserId,
    applicationId: params.applicationId,
    challengeId: params.challengeId,
    type: NOTIFICATION_TYPES.APPLICATION_REJECTED,
    organizerName: params.organizerName,
    courtName: params.courtName,
  });
}

/**
 * Notify organizer when someone applies
 */
export async function notifyNewApplication(params: {
  organizerUserId: number;
  applicationId: number;
  challengeId: number;
  applicantName: string;
  courtName?: string;
}): Promise<Notification> {
  return notifyApplicationStatusChanged({
    userId: params.organizerUserId,
    applicationId: params.applicationId,
    challengeId: params.challengeId,
    type: NOTIFICATION_TYPES.NEW_APPLICATION,
    applicantName: params.applicantName,
    courtName: params.courtName,
  });
}

/**
 * Notify organizer when application is cancelled
 */
export async function notifyApplicationCancelled(params: {
  organizerUserId: number;
  applicationId: number;
  challengeId: number;
  applicantName: string;
  courtName?: string;
}): Promise<Notification> {
  return notifyApplicationStatusChanged({
    userId: params.organizerUserId,
    applicationId: params.applicationId,
    challengeId: params.challengeId,
    type: NOTIFICATION_TYPES.APPLICATION_CANCELLED,
    applicantName: params.applicantName,
    courtName: params.courtName,
  });
}
