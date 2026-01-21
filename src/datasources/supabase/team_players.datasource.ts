import { db } from "./supabase.db";

import type { TeamPlayer } from "@/types/entities/team_player.entity";
import type { RequestStatus } from "@/types/entities/common";

type TeamPlayersRow = {
  eqj_jugador: number;
  eqj_equipo: number;
  eqj_fecha_union?: string | null;
  eqj_estado?: string | null;
};

function mapRowToTeamPlayer(row: TeamPlayersRow): TeamPlayer {
  return {
    playerId: row.eqj_jugador,
    teamId: row.eqj_equipo,
    joinedAt: row.eqj_fecha_union ?? null,
    status: (row.eqj_estado as any) ?? null,
  };
}

function mapTeamPlayerToRow(
  teamPlayer: Partial<TeamPlayer>,
): Partial<TeamPlayersRow> {
  const row: Partial<TeamPlayersRow> = {};

  if (teamPlayer.playerId !== undefined) row.eqj_jugador = teamPlayer.playerId;
  if (teamPlayer.teamId !== undefined) row.eqj_equipo = teamPlayer.teamId;
  if (teamPlayer.joinedAt !== undefined)
    row.eqj_fecha_union = teamPlayer.joinedAt;
  if (teamPlayer.status !== undefined) row.eqj_estado = teamPlayer.status;

  return row;
}

export const TeamPlayersDatasource = {
  async getByTeamId(teamId: number): Promise<TeamPlayer[]> {
    const { data, error } = await db
      .from("equipo_jugador")
      .select("*")
      .eq("eqj_equipo", teamId);
    if (error) throw error;
    return (data as TeamPlayersRow[]).map(mapRowToTeamPlayer);
  },

  async getByPlayerId(playerId: number): Promise<TeamPlayer[]> {
    const { data, error } = await db
      .from("equipo_jugador")
      .select("*")
      .eq("eqj_jugador", playerId);
    if (error) throw error;
    return (data as TeamPlayersRow[]).map(mapRowToTeamPlayer);
  },

  async getByTeamAndStatus(
    teamId: number,
    status: RequestStatus,
  ): Promise<TeamPlayer[]> {
    const { data, error } = await db
      .from("equipo_jugador")
      .select("*")
      .eq("eqj_equipo", teamId)
      .eq("eqj_estado", status);
    if (error) throw error;
    return (data as TeamPlayersRow[]).map(mapRowToTeamPlayer);
  },

  async create(teamPlayer: Omit<TeamPlayer, "joinedAt">): Promise<TeamPlayer> {
    const payload = mapTeamPlayerToRow(teamPlayer);
    const { data, error } = await db
      .from("equipo_jugador")
      .insert(payload)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToTeamPlayer(data as TeamPlayersRow);
  },

  async updateStatus(
    playerId: number,
    teamId: number,
    status: RequestStatus,
  ): Promise<TeamPlayer> {
    const { data, error } = await db
      .from("equipo_jugador")
      .update({ eqj_estado: status })
      .eq("eqj_jugador", playerId)
      .eq("eqj_equipo", teamId)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToTeamPlayer(data as TeamPlayersRow);
  },

  async delete(playerId: number, teamId: number): Promise<void> {
    const { error } = await db
      .from("equipo_jugador")
      .delete()
      .eq("eqj_jugador", playerId)
      .eq("eqj_equipo", teamId);
    if (error) throw error;
  },
};
