import type { MatchApplicationMessagesRepository } from "@/types/repositories/match_application_messages.repository";
import type { MatchApplicationMessage } from "@/types/entities/match_application_message.entity";
import { MatchApplicationMessagesDatasource } from "@/datasources/supabase/match_application_messages.datasource";

export class MatchApplicationMessagesRepositoryImpl implements MatchApplicationMessagesRepository {
  getByApplicationId(
    applicationId: number,
  ): Promise<MatchApplicationMessage[]> {
    return MatchApplicationMessagesDatasource.getByApplicationId(applicationId);
  }

  getById(id: number): Promise<MatchApplicationMessage> {
    return MatchApplicationMessagesDatasource.getById(id);
  }

  getUnreadByUserId(userId: number): Promise<MatchApplicationMessage[]> {
    return MatchApplicationMessagesDatasource.getUnreadByUserId(userId);
  }

  create(
    message: Omit<MatchApplicationMessage, "id" | "date">,
  ): Promise<MatchApplicationMessage> {
    return MatchApplicationMessagesDatasource.create(message);
  }

  markAsRead(id: number): Promise<MatchApplicationMessage> {
    return MatchApplicationMessagesDatasource.markAsRead(id);
  }

  markAllReadByApplicationId(applicationId: number): Promise<void> {
    return MatchApplicationMessagesDatasource.markAllReadByApplicationId(
      applicationId,
    );
  }

  delete(id: number): Promise<void> {
    return MatchApplicationMessagesDatasource.delete(id);
  }
}
