import type { CourtRatingsRepository } from "@/types/repositories/court_ratings.repository";
import type { CourtRating } from "@/types/entities/court_rating.entity";
import { CourtRatingsDatasource } from "@/datasources/supabase/court_ratings.datasource";

export class CourtRatingsRepositoryImpl implements CourtRatingsRepository {
  getByCourtId(courtId: number): Promise<CourtRating[]> {
    return CourtRatingsDatasource.getByCourtId(courtId);
  }

  getAverageByCourtId(courtId: number): Promise<number | null> {
    return CourtRatingsDatasource.getAverageByCourtId(courtId);
  }

  create(rating: Omit<CourtRating, "id" | "date">): Promise<CourtRating> {
    return CourtRatingsDatasource.create(rating);
  }

  update(
    id: number,
    rating: Partial<Omit<CourtRating, "id" | "date">>,
  ): Promise<CourtRating> {
    return CourtRatingsDatasource.update(id, rating);
  }

  delete(id: number): Promise<void> {
    return CourtRatingsDatasource.delete(id);
  }
}
