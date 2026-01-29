import { PushQueueStatus } from "../enums";

/**
 * PushQueue entity
 * Represents a push notification in the queue to be sent
 */
export interface PushQueue {
  id: number;
  notificationId: number;
  userId: number;
  title: string;
  body: string;
  data: Record<string, any>; // jsonb -> object
  status: PushQueueStatus;
  attempts: number;
  error?: string | null;
  scheduledAt: string; // timestamptz -> string ISO
  sentAt?: string | null; // timestamptz -> string ISO
  createdAt: string; // timestamptz -> string ISO
}
