import type { CourtComment } from "@/types/entities/court_comment.entity";

export interface CourtCommentsRepository {
  getByCourtId(courtId: number): Promise<CourtComment[]>;
  getById(id: number): Promise<CourtComment>;
  create(comment: Omit<CourtComment, "id" | "date">): Promise<CourtComment>;
  update(
    id: number,
    comment: Partial<Omit<CourtComment, "id" | "date">>,
  ): Promise<CourtComment>;
  delete(id: number): Promise<void>;
}
