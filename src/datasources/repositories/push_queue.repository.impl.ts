import type { PushQueueRepository } from "@/types/repositories/push_queue.repository";
import type { PushQueue } from "@/types/entities/push_queue.entity";
import type { PushQueueStatus } from "@/types/enums";
import { PushQueueDatasource } from "@/datasources/supabase/push_queue.datasource";

/**
 * PushQueueRepositoryImpl
 * Implementation of the PushQueueRepository interface
 */
export class PushQueueRepositoryImpl implements PushQueueRepository {
  getById(id: number): Promise<PushQueue | null> {
    return PushQueueDatasource.getById(id);
  }

  getPendingByUserId(userId: number): Promise<PushQueue[]> {
    return PushQueueDatasource.getPendingByUserId(userId);
  }

  getByStatus(status: PushQueueStatus, limit?: number): Promise<PushQueue[]> {
    return PushQueueDatasource.getByStatus(status, limit);
  }

  create(
    queue: Omit<PushQueue, "id" | "createdAt" | "attempts" | "status">,
  ): Promise<PushQueue> {
    return PushQueueDatasource.create(queue);
  }

  updateStatus(
    id: number,
    status: PushQueueStatus,
    error?: string | null,
  ): Promise<void> {
    return PushQueueDatasource.updateStatus(id, status, error);
  }

  markAsSent(id: number): Promise<void> {
    return PushQueueDatasource.markAsSent(id);
  }

  markAsFailed(id: number, error: string): Promise<void> {
    return PushQueueDatasource.markAsFailed(id, error);
  }

  incrementAttempts(id: number): Promise<void> {
    return PushQueueDatasource.incrementAttempts(id);
  }
}
