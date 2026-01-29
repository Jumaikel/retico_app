import type { PushTokensRepository } from "@/types/repositories/push_tokens.repository";
import type { PushToken } from "@/types/entities/push_token.entity";
import { PushTokensDatasource } from "@/datasources/supabase/push_tokens.datasource";

/**
 * PushTokensRepositoryImpl
 * Implementation of the PushTokensRepository interface
 */
export class PushTokensRepositoryImpl implements PushTokensRepository {
  getByUserId(userId: number): Promise<PushToken[]> {
    return PushTokensDatasource.getByUserId(userId);
  }

  getById(id: number): Promise<PushToken | null> {
    return PushTokensDatasource.getById(id);
  }

  create(token: Omit<PushToken, "id" | "createdAt" | "updatedAt">): Promise<PushToken> {
    return PushTokensDatasource.create(token);
  }

  update(id: number, token: Partial<PushToken>): Promise<PushToken> {
    return PushTokensDatasource.update(id, token);
  }

  delete(id: number): Promise<void> {
    return PushTokensDatasource.delete(id);
  }

  deactivate(id: number): Promise<void> {
    return PushTokensDatasource.deactivate(id);
  }

  updateLastUsed(id: number): Promise<void> {
    return PushTokensDatasource.updateLastUsed(id);
  }

  upsert(token: Omit<PushToken, "id" | "createdAt" | "updatedAt">): Promise<PushToken> {
    return PushTokensDatasource.upsert(token);
  }
}
