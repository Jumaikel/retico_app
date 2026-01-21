import { db } from "./supabase.db";

import type { CourtSchedule } from "@/types/entities/court_schedule.entity";

type CourtSchedulesRow = {
  hrc_id: number;
  hrc_dia_semana: number;
  hrc_hora_inicio: string;
  hrc_hora_fin: string;
  hrc_activo?: string | null;
  hrc_cancha: number;
};

function mapRowToCourtSchedule(row: CourtSchedulesRow): CourtSchedule {
  return {
    id: row.hrc_id,
    dayOfWeek: row.hrc_dia_semana,
    startTime: row.hrc_hora_inicio,
    endTime: row.hrc_hora_fin,
    active: (row.hrc_activo as any) ?? null,
    courtId: row.hrc_cancha,
  };
}

function mapCourtScheduleToRow(
  schedule: Partial<CourtSchedule>,
): Partial<CourtSchedulesRow> {
  const row: Partial<CourtSchedulesRow> = {};

  if (schedule.id !== undefined) row.hrc_id = schedule.id;
  if (schedule.dayOfWeek !== undefined) row.hrc_dia_semana = schedule.dayOfWeek;
  if (schedule.startTime !== undefined)
    row.hrc_hora_inicio = schedule.startTime;
  if (schedule.endTime !== undefined) row.hrc_hora_fin = schedule.endTime;
  if (schedule.active !== undefined) row.hrc_activo = schedule.active;
  if (schedule.courtId !== undefined) row.hrc_cancha = schedule.courtId;

  return row;
}

export const CourtSchedulesDatasource = {
  async getByCourtId(courtId: number): Promise<CourtSchedule[]> {
    const { data, error } = await db
      .from("horarios_cancha")
      .select("*")
      .eq("hrc_cancha", courtId)
      .eq("hrc_activo", "SI");
    if (error) throw error;
    return (data as CourtSchedulesRow[]).map(mapRowToCourtSchedule);
  },

  async getById(id: number): Promise<CourtSchedule> {
    const { data, error } = await db
      .from("horarios_cancha")
      .select("*")
      .eq("hrc_id", id)
      .single();
    if (error) throw error;
    return mapRowToCourtSchedule(data as CourtSchedulesRow);
  },

  async create(schedule: Omit<CourtSchedule, "id">): Promise<CourtSchedule> {
    const payload = mapCourtScheduleToRow(schedule);
    const { data, error } = await db
      .from("horarios_cancha")
      .insert(payload)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToCourtSchedule(data as CourtSchedulesRow);
  },

  async update(
    id: number,
    schedule: Partial<CourtSchedule>,
  ): Promise<CourtSchedule> {
    const payload = mapCourtScheduleToRow(schedule);
    const { data, error } = await db
      .from("horarios_cancha")
      .update(payload)
      .eq("hrc_id", id)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToCourtSchedule(data as CourtSchedulesRow);
  },

  async delete(id: number): Promise<void> {
    const { error } = await db
      .from("horarios_cancha")
      .delete()
      .eq("hrc_id", id);
    if (error) throw error;
  },

  async bulkCreate(
    schedules: Omit<CourtSchedule, "id">[],
  ): Promise<CourtSchedule[]> {
    const payload = schedules.map(mapCourtScheduleToRow);
    const { data, error } = await db
      .from("horarios_cancha")
      .insert(payload)
      .select("*");
    if (error) throw error;
    return (data as CourtSchedulesRow[]).map(mapRowToCourtSchedule);
  },
};
