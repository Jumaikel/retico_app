import { db } from "./supabase.db";

import type { Sport } from "@/types/entities/sport.entity";

type SportsRow = {
  dpr_id: number;
  dpr_nombre: string;
};

function mapRowToSport(row: SportsRow): Sport {
  return {
    id: row.dpr_id,
    name: row.dpr_nombre,
  };
}

function mapSportToRow(sport: Partial<Sport>): Partial<SportsRow> {
  const row: Partial<SportsRow> = {};

  if (sport.id !== undefined) row.dpr_id = sport.id;
  if (sport.name !== undefined) row.dpr_nombre = sport.name;

  return row;
}

export const SportsDatasource = {
  async getAll(): Promise<Sport[]> {
    const { data, error } = await db.from("deportes").select("*");
    if (error) throw error;
    return (data as SportsRow[]).map(mapRowToSport);
  },

  async getById(id: number): Promise<Sport> {
    const { data, error } = await db
      .from("deportes")
      .select("*")
      .eq("dpr_id", id)
      .single();
    if (error) throw error;
    return mapRowToSport(data as SportsRow);
  },

  async create(sport: Omit<Sport, "id">): Promise<Sport> {
    const payload = mapSportToRow(sport);
    const { data, error } = await db
      .from("deportes")
      .insert(payload)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToSport(data as SportsRow);
  },

  async update(id: number, sport: Partial<Sport>): Promise<Sport> {
    const payload = mapSportToRow(sport);
    const { data, error } = await db
      .from("deportes")
      .update(payload)
      .eq("dpr_id", id)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToSport(data as SportsRow);
  },

  async delete(id: number): Promise<void> {
    const { error } = await db.from("deportes").delete().eq("dpr_id", id);
    if (error) throw error;
  },
};
