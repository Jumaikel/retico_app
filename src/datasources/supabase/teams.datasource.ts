import { db } from "./supabase.db.ts";

import type { Team } from "@/types/entities/team.entity";
import type { YesNo } from "@/types/entities/common";

type TeamsRow = {
  eqp_id: number;
  eqp_nombre: string;
  eqp_activo?: string | null;
  eqp_fecha_creacion?: string | null;
  eqp_reputacion?: number | null;
  eqp_creador: number;
};

function mapRowToTeam(row: TeamsRow): Team {
  return {
    id: row.eqp_id,
    name: row.eqp_nombre,
    active: row.eqp_activo as YesNo | null,
    createdAt: row.eqp_fecha_creacion ?? null,
    reputation: row.eqp_reputacion ?? null,
    creatorId: row.eqp_creador,
  };
}

function mapTeamToRow(team: Partial<Team>): Partial<TeamsRow> {
  const row: Partial<TeamsRow> = {};

  if (team.id !== undefined) row.eqp_id = team.id;
  if (team.name !== undefined) row.eqp_nombre = team.name;
  if (team.active !== undefined) row.eqp_activo = team.active;
  if (team.createdAt !== undefined) row.eqp_fecha_creacion = team.createdAt;
  if (team.reputation !== undefined) row.eqp_reputacion = team.reputation;
  if (team.creatorId !== undefined) row.eqp_creador = team.creatorId;

  return row;
}

export const TeamsDatasource = {
  async getAll(): Promise<Team[]> {
    const { data, error } = await db.from("equipos").select("*");
    if (error) throw error;
    return (data as TeamsRow[]).map(mapRowToTeam);
  },

  async getById(id: number): Promise<Team> {
    const { data, error } = await db
      .from("equipos")
      .select("*")
      .eq("eqp_id", id)
      .single();
    if (error) throw error;
    return mapRowToTeam(data as TeamsRow);
  },

  async getByCreatorId(creatorId: number): Promise<Team[]> {
    const { data, error } = await db
      .from("equipos")
      .select("*")
      .eq("eqp_creador", creatorId)
      .order("eqp_fecha_creacion", { ascending: false });
    if (error) throw error;
    return (data as TeamsRow[]).map(mapRowToTeam);
  },

  async create(team: Omit<Team, "id" | "createdAt">): Promise<Team> {
    const payload = mapTeamToRow(team);
    const { data, error } = await db
      .from("equipos")
      .insert(payload)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToTeam(data as TeamsRow);
  },

  async update(
    id: number,
    team: Partial<Omit<Team, "id" | "createdAt">>,
  ): Promise<Team> {
    const payload = mapTeamToRow(team);
    const { data, error } = await db
      .from("equipos")
      .update(payload)
      .eq("eqp_id", id)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToTeam(data as TeamsRow);
  },

  async delete(id: number): Promise<void> {
    const { error } = await db.from("equipos").delete().eq("eqp_id", id);
    if (error) throw error;
  },
};
