import { db } from "./supabase.db";

import type { MatchApplication } from "@/types/entities/match_application.entity";
import type { MatchStatus } from "@/types/entities/common";

type MatchApplicationsRow = {
  rtp_id: number;
  rtp_estado?: string | null;
  rtp_fecha?: string | null;
  rtp_reserva: number;
  rtp_usuario: number;
};

function mapRowToMatchApplication(row: MatchApplicationsRow): MatchApplication {
  return {
    id: row.rtp_id,
    status: (row.rtp_estado as any) ?? null,
    date: row.rtp_fecha ?? null,
    reservationId: row.rtp_reserva,
    userId: row.rtp_usuario,
  };
}

function mapMatchApplicationToRow(
  application: Partial<MatchApplication>,
): Partial<MatchApplicationsRow> {
  const row: Partial<MatchApplicationsRow> = {};

  if (application.id !== undefined) row.rtp_id = application.id;
  if (application.status !== undefined) row.rtp_estado = application.status;
  if (application.date !== undefined) row.rtp_fecha = application.date;
  if (application.reservationId !== undefined)
    row.rtp_reserva = application.reservationId;
  if (application.userId !== undefined) row.rtp_usuario = application.userId;

  return row;
}

export const MatchApplicationsDatasource = {
  async getAll(): Promise<MatchApplication[]> {
    const { data, error } = await db
      .from("reto_postulaciones")
      .select("*")
      .order("rtp_fecha", { ascending: false });
    if (error) throw error;
    return (data as MatchApplicationsRow[]).map(mapRowToMatchApplication);
  },

  async getById(id: number): Promise<MatchApplication> {
    const { data, error } = await db
      .from("reto_postulaciones")
      .select("*")
      .eq("rtp_id", id)
      .single();
    if (error) throw error;
    return mapRowToMatchApplication(data as MatchApplicationsRow);
  },

  async getByReservationId(reservationId: number): Promise<MatchApplication[]> {
    const { data, error } = await db
      .from("reto_postulaciones")
      .select("*")
      .eq("rtp_reserva", reservationId)
      .order("rtp_fecha", { ascending: false });
    if (error) throw error;
    return (data as MatchApplicationsRow[]).map(mapRowToMatchApplication);
  },

  async getByUserId(userId: number): Promise<MatchApplication[]> {
    const { data, error } = await db
      .from("reto_postulaciones")
      .select("*")
      .eq("rtp_usuario", userId)
      .order("rtp_fecha", { ascending: false });
    if (error) throw error;
    return (data as MatchApplicationsRow[]).map(mapRowToMatchApplication);
  },

  async getByReservationAndUserId(
    reservationId: number,
    userId: number,
  ): Promise<MatchApplication | null> {
    const { data, error } = await db
      .from("reto_postulaciones")
      .select("*")
      .eq("rtp_reserva", reservationId)
      .eq("rtp_usuario", userId)
      .maybeSingle();
    if (error) throw error;
    return data ? mapRowToMatchApplication(data as MatchApplicationsRow) : null;
  },

  async create(
    application: Omit<MatchApplication, "id" | "date">,
  ): Promise<MatchApplication> {
    const payload = mapMatchApplicationToRow(application);
    const { data, error } = await db
      .from("reto_postulaciones")
      .insert(payload)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToMatchApplication(data as MatchApplicationsRow);
  },

  async updateStatus(
    id: number,
    status: MatchStatus,
  ): Promise<MatchApplication> {
    const { data, error } = await db
      .from("reto_postulaciones")
      .update({ rtp_estado: status })
      .eq("rtp_id", id)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToMatchApplication(data as MatchApplicationsRow);
  },

  async delete(id: number): Promise<void> {
    const { error } = await db
      .from("reto_postulaciones")
      .delete()
      .eq("rtp_id", id);
    if (error) throw error;
  },
};
