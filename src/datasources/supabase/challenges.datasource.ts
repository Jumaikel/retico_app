import { db } from "./supabase.db";

import type { Challenge } from "@/types/entities/challenge.entity";

type ChallengesRow = {
  rto_id: number;
  rto_estado?: string | null;
  rto_max_jugadores: number;
  rto_jugadores_confirmados?: number | null;
  rto_expira_en: string;
  rto_creado_en?: string | null;
  rto_mensaje: string;
};

function mapRowToChallenge(row: ChallengesRow): Challenge {
  return {
    id: row.rto_id,
    status: (row.rto_estado as any) ?? null,
    maxPlayers: row.rto_max_jugadores,
    confirmedPlayers: row.rto_jugadores_confirmados ?? null,
    expiresAt: row.rto_expira_en,
    createdAt: row.rto_creado_en ?? null,
    message: row.rto_mensaje,
  };
}

function mapChallengeToRow(
  challenge: Partial<Challenge>,
): Partial<ChallengesRow> {
  const row: Partial<ChallengesRow> = {};

  if (challenge.id !== undefined) row.rto_id = challenge.id;
  if (challenge.status !== undefined) row.rto_estado = challenge.status;
  if (challenge.maxPlayers !== undefined)
    row.rto_max_jugadores = challenge.maxPlayers;
  if (challenge.confirmedPlayers !== undefined)
    row.rto_jugadores_confirmados = challenge.confirmedPlayers;
  if (challenge.expiresAt !== undefined)
    row.rto_expira_en = challenge.expiresAt;
  if (challenge.createdAt !== undefined)
    row.rto_creado_en = challenge.createdAt;
  if (challenge.message !== undefined) row.rto_mensaje = challenge.message;

  return row;
}

export const ChallengesDatasource = {
  async getAll(): Promise<Challenge[]> {
    const { data, error } = await db.from("retos").select("*");
    if (error) throw error;
    return (data as ChallengesRow[]).map(mapRowToChallenge);
  },

  async getById(id: number): Promise<Challenge> {
    const { data, error } = await db
      .from("retos")
      .select("*")
      .eq("rto_id", id)
      .single();
    if (error) throw error;
    return mapRowToChallenge(data as ChallengesRow);
  },

  async getByStatus(status: string): Promise<Challenge[]> {
    const { data, error } = await db
      .from("retos")
      .select("*")
      .eq("rto_estado", status);
    if (error) throw error;
    return (data as ChallengesRow[]).map(mapRowToChallenge);
  },

  async getOpen(): Promise<Challenge[]> {
    const { data, error } = await db
      .from("retos")
      .select("*")
      .eq("rto_estado", "OPEN")
      .gt("rto_expira_en", new Date().toISOString());
    if (error) throw error;
    return (data as ChallengesRow[]).map(mapRowToChallenge);
  },

  async create(challenge: Omit<Challenge, "id">): Promise<Challenge> {
    const payload = mapChallengeToRow(challenge);
    const { data, error } = await db
      .from("retos")
      .insert(payload)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToChallenge(data as ChallengesRow);
  },

  async update(id: number, challenge: Partial<Challenge>): Promise<Challenge> {
    const payload = mapChallengeToRow(challenge);
    const { data, error } = await db
      .from("retos")
      .update(payload)
      .eq("rto_id", id)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToChallenge(data as ChallengesRow);
  },

  async delete(id: number): Promise<void> {
    const { error } = await db.from("retos").delete().eq("rto_id", id);
    if (error) throw error;
  },
};
