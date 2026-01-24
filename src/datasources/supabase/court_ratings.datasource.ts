import { db } from "./supabase_db";

import type { CourtRating } from "@/types/entities/court_rating.entity";

type CourtRatingsRow = {
  clc_id: number;
  clc_puntuacion: number;
  clc_fecha?: string | null;
  clc_cancha: number;
  clc_usuario?: number | null;
};

function mapRowToCourtRating(row: CourtRatingsRow): CourtRating {
  return {
    id: row.clc_id,
    rating: row.clc_puntuacion,
    date: row.clc_fecha ?? null,
    courtId: row.clc_cancha,
    userId: row.clc_usuario ?? null,
  };
}

function mapCourtRatingToRow(
  rating: Partial<CourtRating>,
): Partial<CourtRatingsRow> {
  const row: Partial<CourtRatingsRow> = {};

  if (rating.id !== undefined) row.clc_id = rating.id;
  if (rating.rating !== undefined) row.clc_puntuacion = rating.rating;
  if (rating.date !== undefined) row.clc_fecha = rating.date;
  if (rating.courtId !== undefined) row.clc_cancha = rating.courtId;
  if (rating.userId !== undefined) row.clc_usuario = rating.userId;

  return row;
}

export const CourtRatingsDatasource = {
  async getByCourtId(courtId: number): Promise<CourtRating[]> {
    const { data, error } = await db
      .from("calificaciones_cancha")
      .select("*")
      .eq("clc_cancha", courtId)
      .order("clc_fecha", { ascending: false });
    if (error) throw error;
    return (data as CourtRatingsRow[]).map(mapRowToCourtRating);
  },

  async getAverageByCourtId(courtId: number): Promise<number> {
    const { data, error } = await db
      .from("calificaciones_cancha")
      .select("clc_puntuacion")
      .eq("clc_cancha", courtId);

    if (error) throw error;
    if (!data || data.length === 0) return 0;

    const sum = data.reduce(
      (acc: any, cal: any) => acc + cal.clc_puntuacion,
      0,
    );
    return sum / data.length;
  },

  async create(rating: Omit<CourtRating, "id" | "date">): Promise<CourtRating> {
    const payload = mapCourtRatingToRow(rating);
    const { data, error } = await db
      .from("calificaciones_cancha")
      .insert(payload)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToCourtRating(data as CourtRatingsRow);
  },

  async update(
    id: number,
    rating: Partial<Omit<CourtRating, "id" | "date">>,
  ): Promise<CourtRating> {
    const payload = mapCourtRatingToRow(rating);
    const { data, error } = await db
      .from("calificaciones_cancha")
      .update(payload)
      .eq("clc_id", id)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToCourtRating(data as CourtRatingsRow);
  },

  async delete(id: number): Promise<void> {
    const { error } = await db
      .from("calificaciones_cancha")
      .delete()
      .eq("clc_id", id);
    if (error) throw error;
  },
};
