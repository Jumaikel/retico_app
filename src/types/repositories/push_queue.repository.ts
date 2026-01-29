import type { PushQueue } from "@/types/entities/push_queue.entity";
import type { PushQueueStatus } from "@/types/enums";

/**
 * PushQueueRepository interface
 * Handles operations for push notification queue
 * Note: This is primarily for admin/service role usage
 */
export interface PushQueueRepository {
  /**
   * Get a push queue item by id
   */
  getById(id: number): Promise<PushQueue | null>;

  /**
   * Get all pending push notifications for a user
   */
  getPendingByUserId(userId: number): Promise<PushQueue[]>;

  /**
   * Get push notifications by status
   */
  getByStatus(status: PushQueueStatus, limit?: number): Promise<PushQueue[]>;

  /**
   * Create a new push queue entry (usually via trigger)
   */
  create(
    queue: Omit<PushQueue, "id" | "createdAt" | "attempts" | "status">,
  ): Promise<PushQueue>;

  /**
   * Update push queue status
   */
  updateStatus(
    id: number,
    status: PushQueueStatus,
    error?: string | null,
  ): Promise<void>;

  /**
   * Mark as sent
   */
  markAsSent(id: number): Promise<void>;

  /**
   * Mark as failed with error
   */
  markAsFailed(id: number, error: string): Promise<void>;

  /**
   * Increment attempts
   */
  incrementAttempts(id: number): Promise<void>;
}
