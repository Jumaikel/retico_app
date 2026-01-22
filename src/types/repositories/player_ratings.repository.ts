import type { PlayerRating } from "@/types/entities/player_rating.entity";

export interface PlayerRatingsRepository {
  getAll(): Promise<PlayerRating[]>;
  getById(id: number): Promise<PlayerRating>;
  getByUserId(userId: number): Promise<PlayerRating[]>;
  create(rating: Omit<PlayerRating, "id">): Promise<PlayerRating>;
  update(id: number, rating: Partial<PlayerRating>): Promise<PlayerRating>;
  delete(id: number): Promise<void>;
}
