import { db } from "./supabase_db";

import type { MatchApplicationMessage } from "@/types/entities/match_application_message.entity";

type MatchApplicationMessagesRow = {
  rpm_id: number;
  rpm_mensaje: string;
  rpm_fecha?: string | null;
  rpm_leido?: string | null;
  rpm_postulacion: number;
  rpm_usuario: number;
};

function mapRowToMatchApplicationMessage(
  row: MatchApplicationMessagesRow,
): MatchApplicationMessage {
  return {
    id: row.rpm_id,
    message: row.rpm_mensaje,
    date: row.rpm_fecha ?? null,
    read: (row.rpm_leido as any) ?? null,
    applicationId: row.rpm_postulacion,
    userId: row.rpm_usuario,
  };
}

function mapMatchApplicationMessageToRow(
  message: Partial<MatchApplicationMessage>,
): Partial<MatchApplicationMessagesRow> {
  const row: Partial<MatchApplicationMessagesRow> = {};

  if (message.id !== undefined) row.rpm_id = message.id;
  if (message.message !== undefined) row.rpm_mensaje = message.message;
  if (message.date !== undefined) row.rpm_fecha = message.date;
  if (message.read !== undefined) row.rpm_leido = message.read;
  if (message.applicationId !== undefined)
    row.rpm_postulacion = message.applicationId;
  if (message.userId !== undefined) row.rpm_usuario = message.userId;

  return row;
}

export const MatchApplicationMessagesDatasource = {
  async getByApplicationId(
    applicationId: number,
  ): Promise<MatchApplicationMessage[]> {
    const { data, error } = await db
      .from("reto_postulacion_mensajes")
      .select("*")
      .eq("rpm_postulacion", applicationId)
      .order("rpm_fecha", { ascending: true });
    if (error) throw error;
    return (data as MatchApplicationMessagesRow[]).map(
      mapRowToMatchApplicationMessage,
    );
  },

  async getById(id: number): Promise<MatchApplicationMessage> {
    const { data, error } = await db
      .from("reto_postulacion_mensajes")
      .select("*")
      .eq("rpm_id", id)
      .single();
    if (error) throw error;
    return mapRowToMatchApplicationMessage(data as MatchApplicationMessagesRow);
  },

  async getUnreadByUserId(userId: number): Promise<MatchApplicationMessage[]> {
    const { data, error } = await db
      .from("reto_postulacion_mensajes")
      .select("*")
      .eq("rpm_leido", "NO")
      .neq("rpm_usuario", userId);
    if (error) throw error;
    return (data as MatchApplicationMessagesRow[]).map(
      mapRowToMatchApplicationMessage,
    );
  },

  async create(
    message: Omit<MatchApplicationMessage, "id" | "date">,
  ): Promise<MatchApplicationMessage> {
    const payload = mapMatchApplicationMessageToRow(message);
    const { data, error } = await db
      .from("reto_postulacion_mensajes")
      .insert(payload)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToMatchApplicationMessage(data as MatchApplicationMessagesRow);
  },

  async markAsRead(id: number): Promise<MatchApplicationMessage> {
    const { data, error } = await db
      .from("reto_postulacion_mensajes")
      .update({ rpm_leido: "SI" })
      .eq("rpm_id", id)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToMatchApplicationMessage(data as MatchApplicationMessagesRow);
  },

  async markAllReadByApplicationId(applicationId: number): Promise<void> {
    const { error } = await db
      .from("reto_postulacion_mensajes")
      .update({ rpm_leido: "SI" })
      .eq("rpm_postulacion", applicationId);
    if (error) throw error;
  },

  async delete(id: number): Promise<void> {
    const { error } = await db
      .from("reto_postulacion_mensajes")
      .delete()
      .eq("rpm_id", id);
    if (error) throw error;
  },
};
