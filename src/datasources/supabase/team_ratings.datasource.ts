import { db } from "./supabase.db";

import type { TeamRating } from "@/types/entities/team_rating.entity";

type TeamRatingsRow = {
  cle_id: number;
  cle_puntuacion: number;
  cle_fecha?: string | null;
  cle_equipo: number;
};

function mapRowToTeamRating(row: TeamRatingsRow): TeamRating {
  return {
    id: row.cle_id,
    rating: row.cle_puntuacion,
    date: row.cle_fecha ?? null,
    teamId: row.cle_equipo,
  };
}

function mapTeamRatingToRow(
  rating: Partial<TeamRating>,
): Partial<TeamRatingsRow> {
  const row: Partial<TeamRatingsRow> = {};

  if (rating.id !== undefined) row.cle_id = rating.id;
  if (rating.rating !== undefined) row.cle_puntuacion = rating.rating;
  if (rating.date !== undefined) row.cle_fecha = rating.date;
  if (rating.teamId !== undefined) row.cle_equipo = rating.teamId;

  return row;
}

export const TeamRatingsDatasource = {
  async getByTeamId(teamId: number): Promise<TeamRating[]> {
    const { data, error } = await db
      .from("calificaciones_equipo")
      .select("*")
      .eq("cle_equipo", teamId)
      .order("cle_fecha", { ascending: false });
    if (error) throw error;
    return (data as TeamRatingsRow[]).map(mapRowToTeamRating);
  },

  async getAverageByTeamId(teamId: number): Promise<number> {
    const { data, error } = await db
      .from("calificaciones_equipo")
      .select("cle_puntuacion")
      .eq("cle_equipo", teamId);

    if (error) throw error;
    if (!data || data.length === 0) return 0;

    const sum = data.reduce(
      (acc: any, cal: any) => acc + cal.cle_puntuacion,
      0,
    );
    return sum / data.length;
  },

  async create(rating: Omit<TeamRating, "id" | "date">): Promise<TeamRating> {
    const payload = mapTeamRatingToRow(rating);
    const { data, error } = await db
      .from("calificaciones_equipo")
      .insert(payload)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToTeamRating(data as TeamRatingsRow);
  },

  async delete(id: number): Promise<void> {
    const { error } = await db
      .from("calificaciones_equipo")
      .delete()
      .eq("cle_id", id);
    if (error) throw error;
  },
};
