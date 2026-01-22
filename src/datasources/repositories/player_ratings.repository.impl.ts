import type { PlayerRatingsRepository } from "@/types/repositories/player_ratings.repository";
import type { PlayerRating } from "@/types/entities/player_rating.entity";
import { PlayerRatingsDatasource } from "@/datasources/supabase/player_ratings.datasource";

export class PlayerRatingsRepositoryImpl implements PlayerRatingsRepository {
  getAll(): Promise<PlayerRating[]> {
    return PlayerRatingsDatasource.getAll();
  }

  getById(id: number): Promise<PlayerRating> {
    return PlayerRatingsDatasource.getById(id);
  }

  getByUserId(userId: number): Promise<PlayerRating[]> {
    return PlayerRatingsDatasource.getByUserId(userId);
  }

  create(rating: Omit<PlayerRating, "id">): Promise<PlayerRating> {
    return PlayerRatingsDatasource.create(rating);
  }

  update(id: number, rating: Partial<PlayerRating>): Promise<PlayerRating> {
    return PlayerRatingsDatasource.update(id, rating);
  }

  delete(id: number): Promise<void> {
    return PlayerRatingsDatasource.delete(id);
  }
}
