import { db } from "./supabase_db";

import type { ReservationMessage } from "@/types/entities/reservation_message.entity";

type ReservationMessagesRow = {
  rsm_id: number;
  rsm_mensaje: string;
  rsm_fecha?: string | null;
  rsm_leido?: string | null;
  rsm_reserva: number;
  rsm_usuario: number;
};

function mapRowToReservationMessage(
  row: ReservationMessagesRow,
): ReservationMessage {
  return {
    id: row.rsm_id,
    message: row.rsm_mensaje,
    date: row.rsm_fecha ?? null,
    read: (row.rsm_leido as any) ?? null,
    reservationId: row.rsm_reserva,
    userId: row.rsm_usuario,
  };
}

function mapReservationMessageToRow(
  message: Partial<ReservationMessage>,
): Partial<ReservationMessagesRow> {
  const row: Partial<ReservationMessagesRow> = {};

  if (message.id !== undefined) row.rsm_id = message.id;
  if (message.message !== undefined) row.rsm_mensaje = message.message;
  if (message.date !== undefined) row.rsm_fecha = message.date;
  if (message.read !== undefined) row.rsm_leido = message.read;
  if (message.reservationId !== undefined)
    row.rsm_reserva = message.reservationId;
  if (message.userId !== undefined) row.rsm_usuario = message.userId;

  return row;
}

export const ReservationMessagesDatasource = {
  async getByReservationId(
    reservationId: number,
  ): Promise<ReservationMessage[]> {
    const { data, error } = await db
      .from("reserva_mensajes")
      .select("*")
      .eq("rsm_reserva", reservationId)
      .order("rsm_fecha", { ascending: true });
    if (error) throw error;
    return (data as ReservationMessagesRow[]).map(mapRowToReservationMessage);
  },

  async getById(id: number): Promise<ReservationMessage> {
    const { data, error } = await db
      .from("reserva_mensajes")
      .select("*")
      .eq("rsm_id", id)
      .single();
    if (error) throw error;
    return mapRowToReservationMessage(data as ReservationMessagesRow);
  },

  async getUnreadByUserId(userId: number): Promise<ReservationMessage[]> {
    const { data, error } = await db
      .from("reserva_mensajes")
      .select("*")
      .eq("rsm_leido", "NO")
      .neq("rsm_usuario", userId);
    if (error) throw error;
    return (data as ReservationMessagesRow[]).map(mapRowToReservationMessage);
  },

  async create(
    message: Omit<ReservationMessage, "id" | "date">,
  ): Promise<ReservationMessage> {
    const payload = mapReservationMessageToRow(message);
    const { data, error } = await db
      .from("reserva_mensajes")
      .insert(payload)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToReservationMessage(data as ReservationMessagesRow);
  },

  async markAsRead(id: number): Promise<ReservationMessage> {
    const { data, error } = await db
      .from("reserva_mensajes")
      .update({ rsm_leido: "SI" })
      .eq("rsm_id", id)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToReservationMessage(data as ReservationMessagesRow);
  },

  async markAllReadByReservationId(reservationId: number): Promise<void> {
    const { error } = await db
      .from("reserva_mensajes")
      .update({ rsm_leido: "SI" })
      .eq("rsm_reserva", reservationId);
    if (error) throw error;
  },

  async delete(id: number): Promise<void> {
    const { error } = await db
      .from("reserva_mensajes")
      .delete()
      .eq("rsm_id", id);
    if (error) throw error;
  },
};
