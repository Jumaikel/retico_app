import { db } from "./supabase_db";

import type { PlayerRating } from "@/types/entities/player_rating.entity";

type PlayerRatingsRow = {
  clj_id: number;
  clj_puntuacion: number;
  clj_fecha?: string | null;
  clj_usuario: number;
  clj_calificador?: number;
};

function mapRowToPlayerRating(row: PlayerRatingsRow): PlayerRating {
  return {
    id: row.clj_id,
    rating: row.clj_puntuacion,
    date: row.clj_fecha ?? null,
    userId: row.clj_usuario,
    ratedById: row.clj_calificador ?? undefined,
  };
}

function mapPlayerRatingToRow(
  rating: Partial<PlayerRating>,
): Partial<PlayerRatingsRow> {
  const row: Partial<PlayerRatingsRow> = {};

  if (rating.id !== undefined) row.clj_id = rating.id;
  if (rating.rating !== undefined) row.clj_puntuacion = rating.rating;
  if (rating.date !== undefined) row.clj_fecha = rating.date;
  if (rating.userId !== undefined) row.clj_usuario = rating.userId;
  if (rating.ratedById !== undefined) row.clj_calificador = rating.ratedById;

  return row;
}

export const PlayerRatingsDatasource = {
  async getAll(): Promise<PlayerRating[]> {
    const { data, error } = await db.from("calificaciones_jugador").select("*");
    if (error) throw error;
    return (data as PlayerRatingsRow[]).map(mapRowToPlayerRating);
  },

  async getById(id: number): Promise<PlayerRating> {
    const { data, error } = await db
      .from("calificaciones_jugador")
      .select("*")
      .eq("clj_id", id)
      .single();
    if (error) throw error;
    return mapRowToPlayerRating(data as PlayerRatingsRow);
  },

  async getByUserId(userId: number): Promise<PlayerRating[]> {
    const { data, error } = await db
      .from("calificaciones_jugador")
      .select("*")
      .eq("clj_usuario", userId)
      .order("clj_fecha", { ascending: false });
    if (error) throw error;
    return (data as PlayerRatingsRow[]).map(mapRowToPlayerRating);
  },

  async create(rating: Omit<PlayerRating, "id">): Promise<PlayerRating> {
    const payload = mapPlayerRatingToRow(rating);
    const { data, error } = await db
      .from("calificaciones_jugador")
      .insert(payload)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToPlayerRating(data as PlayerRatingsRow);
  },

  async update(
    id: number,
    rating: Partial<PlayerRating>,
  ): Promise<PlayerRating> {
    const payload = mapPlayerRatingToRow(rating);
    const { data, error } = await db
      .from("calificaciones_jugador")
      .update(payload)
      .eq("clj_id", id)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToPlayerRating(data as PlayerRatingsRow);
  },

  async delete(id: number): Promise<void> {
    const { error } = await db
      .from("calificaciones_jugador")
      .delete()
      .eq("clj_id", id);
    if (error) throw error;
  },
};
