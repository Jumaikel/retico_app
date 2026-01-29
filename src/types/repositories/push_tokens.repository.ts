import type { PushToken } from "@/types/entities/push_token.entity";

/**
 * PushTokensRepository interface
 * Handles operations for push tokens
 */
export interface PushTokensRepository {
  /**
   * Get all active push tokens for a user
   */
  getByUserId(userId: number): Promise<PushToken[]>;

  /**
   * Get a specific push token by id
   */
  getById(id: number): Promise<PushToken | null>;

  /**
   * Create a new push token
   */
  create(token: Omit<PushToken, "id" | "createdAt" | "updatedAt">): Promise<PushToken>;

  /**
   * Update an existing push token
   */
  update(id: number, token: Partial<PushToken>): Promise<PushToken>;

  /**
   * Delete a push token
   */
  delete(id: number): Promise<void>;

  /**
   * Deactivate a push token
   */
  deactivate(id: number): Promise<void>;

  /**
   * Update last used timestamp
   */
  updateLastUsed(id: number): Promise<void>;

  /**
   * Get or create a push token (upsert by userId and token)
   */
  upsert(token: Omit<PushToken, "id" | "createdAt" | "updatedAt">): Promise<PushToken>;
}
