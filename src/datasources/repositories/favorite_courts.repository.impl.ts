import type { FavoriteCourtsRepository } from "@/types/repositories/favorite_courts.repository";
import type { FavoriteCourt } from "@/types/entities/favorite_court.entity";
import { FavoriteCourtsDatasource } from "@/datasources/supabase/favorite_courts.datasource";

export class FavoriteCourtsRepositoryImpl implements FavoriteCourtsRepository {
  getAll(): Promise<FavoriteCourt[]> {
    return FavoriteCourtsDatasource.getAll();
  }

  getByUserId(userId: number): Promise<FavoriteCourt[]> {
    return FavoriteCourtsDatasource.getByUserId(userId);
  }

  getByCourtId(courtId: number): Promise<FavoriteCourt[]> {
    return FavoriteCourtsDatasource.getByCourtId(courtId);
  }

  isFavorite(userId: number, courtId: number): Promise<boolean> {
    return FavoriteCourtsDatasource.isFavorite(userId, courtId);
  }

  add(userId: number, courtId: number): Promise<FavoriteCourt> {
    return FavoriteCourtsDatasource.add(userId, courtId);
  }

  remove(userId: number, courtId: number): Promise<void> {
    return FavoriteCourtsDatasource.remove(userId, courtId);
  }
}
