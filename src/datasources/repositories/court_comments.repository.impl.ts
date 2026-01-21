import type { CourtCommentsRepository } from "@/types/repositories/court_comments.repository";
import type { CourtComment } from "@/types/entities/court_comment.entity";
import { CourtCommentsDatasource } from "@/datasources/supabase/court_comments.datasource";

export class CourtCommentsRepositoryImpl implements CourtCommentsRepository {
  getByCourtId(courtId: number): Promise<CourtComment[]> {
    return CourtCommentsDatasource.getByCourtId(courtId);
  }

  getById(id: number): Promise<CourtComment> {
    return CourtCommentsDatasource.getById(id);
  }

  create(comment: Omit<CourtComment, "id" | "date">): Promise<CourtComment> {
    return CourtCommentsDatasource.create(comment);
  }

  update(
    id: number,
    comment: Partial<Omit<CourtComment, "id" | "date">>,
  ): Promise<CourtComment> {
    return CourtCommentsDatasource.update(id, comment);
  }

  delete(id: number): Promise<void> {
    return CourtCommentsDatasource.delete(id);
  }
}
