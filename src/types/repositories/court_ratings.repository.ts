import type { CourtRating } from "@/types/entities/court_rating.entity";

export interface CourtRatingsRepository {
  getByCourtId(courtId: number): Promise<CourtRating[]>;
  getAverageByCourtId(courtId: number): Promise<number | null>;
  create(rating: Omit<CourtRating, "id" | "date">): Promise<CourtRating>;
  update(
    id: number,
    rating: Partial<Omit<CourtRating, "id" | "date">>,
  ): Promise<CourtRating>;
  delete(id: number): Promise<void>;
}
