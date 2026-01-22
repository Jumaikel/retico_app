import type { FavoriteCourt } from "@/types/entities/favorite_court.entity";

export interface FavoriteCourtsRepository {
  getAll(): Promise<FavoriteCourt[]>;
  getByUserId(userId: number): Promise<FavoriteCourt[]>;
  getByCourtId(courtId: number): Promise<FavoriteCourt[]>;
  isFavorite(userId: number, courtId: number): Promise<boolean>;
  add(userId: number, courtId: number): Promise<FavoriteCourt>;
  remove(userId: number, courtId: number): Promise<void>;
}
