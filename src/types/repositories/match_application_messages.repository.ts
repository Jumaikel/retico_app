import type { MatchApplicationMessage } from "@/types/entities/match_application_message.entity";

export interface MatchApplicationMessagesRepository {
  getByApplicationId(applicationId: number): Promise<MatchApplicationMessage[]>;
  getById(id: number): Promise<MatchApplicationMessage>;
  getUnreadByUserId(userId: number): Promise<MatchApplicationMessage[]>;
  create(
    message: Omit<MatchApplicationMessage, "id" | "date">,
  ): Promise<MatchApplicationMessage>;
  markAsRead(id: number): Promise<MatchApplicationMessage>;
  markAllReadByApplicationId(applicationId: number): Promise<void>;
  delete(id: number): Promise<void>;
}
