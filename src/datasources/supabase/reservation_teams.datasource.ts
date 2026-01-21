import { db } from "./supabase.db";

import type { ReservationTeam } from "@/types/entities/reservation_team.entity";

type ReservationTeamsRow = {
  rxe_reserva: number;
  rxe_equipo: number;
  rxe_presente: string;
};

function mapRowToReservationTeam(row: ReservationTeamsRow): ReservationTeam {
  return {
    reservationId: row.rxe_reserva,
    teamId: row.rxe_equipo,
    present: row.rxe_presente as any,
  };
}

function mapReservationTeamToRow(
  reservationTeam: Partial<ReservationTeam>,
): Partial<ReservationTeamsRow> {
  const row: Partial<ReservationTeamsRow> = {};

  if (reservationTeam.reservationId !== undefined)
    row.rxe_reserva = reservationTeam.reservationId;
  if (reservationTeam.teamId !== undefined)
    row.rxe_equipo = reservationTeam.teamId;
  if (reservationTeam.present !== undefined)
    row.rxe_presente = reservationTeam.present;

  return row;
}

export const ReservationTeamsDatasource = {
  async getByReservationId(reservationId: number): Promise<ReservationTeam[]> {
    const { data, error } = await db
      .from("reserva_equipo")
      .select("*")
      .eq("rxe_reserva", reservationId);
    if (error) throw error;
    return (data as ReservationTeamsRow[]).map(mapRowToReservationTeam);
  },

  async getByTeamId(teamId: number): Promise<ReservationTeam[]> {
    const { data, error } = await db
      .from("reserva_equipo")
      .select("*")
      .eq("rxe_equipo", teamId);
    if (error) throw error;
    return (data as ReservationTeamsRow[]).map(mapRowToReservationTeam);
  },

  async create(reservationTeam: ReservationTeam): Promise<ReservationTeam> {
    const payload = mapReservationTeamToRow(reservationTeam);
    const { data, error } = await db
      .from("reserva_equipo")
      .insert(payload)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToReservationTeam(data as ReservationTeamsRow);
  },

  async updatePresence(
    reservationId: number,
    teamId: number,
    present: "SI" | "NO",
  ): Promise<ReservationTeam> {
    const { data, error } = await db
      .from("reserva_equipo")
      .update({ rxe_presente: present })
      .eq("rxe_reserva", reservationId)
      .eq("rxe_equipo", teamId)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToReservationTeam(data as ReservationTeamsRow);
  },

  async delete(reservationId: number, teamId: number): Promise<void> {
    const { error } = await db
      .from("reserva_equipo")
      .delete()
      .eq("rxe_reserva", reservationId)
      .eq("rxe_equipo", teamId);
    if (error) throw error;
  },
};
