import { db } from "./supabase.db";

import type { FavoriteCourt } from "@/types/entities/favorite_court.entity";

type FavoriteCourtsRow = {
  cfv_usuario: number;
  cfv_cancha: number;
};

function mapRowToFavoriteCourt(row: FavoriteCourtsRow): FavoriteCourt {
  return {
    userId: row.cfv_usuario,
    courtId: row.cfv_cancha,
  };
}

function mapFavoriteCourtToRow(
  favorite: Partial<FavoriteCourt>,
): Partial<FavoriteCourtsRow> {
  const row: Partial<FavoriteCourtsRow> = {};

  if (favorite.userId !== undefined) row.cfv_usuario = favorite.userId;
  if (favorite.courtId !== undefined) row.cfv_cancha = favorite.courtId;

  return row;
}

export const FavoriteCourtsDatasource = {
  async getAll(): Promise<FavoriteCourt[]> {
    const { data, error } = await db.from("canchas_favoritas").select("*");
    if (error) throw error;
    return (data as FavoriteCourtsRow[]).map(mapRowToFavoriteCourt);
  },

  async getByUserId(userId: number): Promise<FavoriteCourt[]> {
    const { data, error } = await db
      .from("canchas_favoritas")
      .select("*")
      .eq("cfv_usuario", userId);
    if (error) throw error;
    return (data as FavoriteCourtsRow[]).map(mapRowToFavoriteCourt);
  },

  async getByCourtId(courtId: number): Promise<FavoriteCourt[]> {
    const { data, error } = await db
      .from("canchas_favoritas")
      .select("*")
      .eq("cfv_cancha", courtId);
    if (error) throw error;
    return (data as FavoriteCourtsRow[]).map(mapRowToFavoriteCourt);
  },

  async isFavorite(userId: number, courtId: number): Promise<boolean> {
    const { data, error } = await db
      .from("canchas_favoritas")
      .select("*")
      .eq("cfv_usuario", userId)
      .eq("cfv_cancha", courtId)
      .single();
    if (error && error.code !== "PGRST116") throw error;
    return !!data;
  },

  async add(userId: number, courtId: number): Promise<FavoriteCourt> {
    const payload = { cfv_usuario: userId, cfv_cancha: courtId };
    const { data, error } = await db
      .from("canchas_favoritas")
      .insert(payload)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToFavoriteCourt(data as FavoriteCourtsRow);
  },

  async remove(userId: number, courtId: number): Promise<void> {
    const { error } = await db
      .from("canchas_favoritas")
      .delete()
      .eq("cfv_usuario", userId)
      .eq("cfv_cancha", courtId);
    if (error) throw error;
  },
};
