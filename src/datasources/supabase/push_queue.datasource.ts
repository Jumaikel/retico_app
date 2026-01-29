import { db } from "./supabase_db";
import type { PushQueue } from "@/types/entities/push_queue.entity";
import type { PushQueueStatus } from "@/types/enums";

type PushQueueRow = {
  psq_id: number;
  psq_notificacion_id: number;
  psq_usuario: number;
  psq_titulo: string;
  psq_cuerpo: string;
  psq_data: any; // jsonb
  psq_estado: string;
  psq_intentos: number;
  psq_error?: string | null;
  psq_programado_en: string;
  psq_enviado_en?: string | null;
  psq_creado_en: string;
};

function mapRowToPushQueue(row: PushQueueRow): PushQueue {
  return {
    id: row.psq_id,
    notificationId: row.psq_notificacion_id,
    userId: row.psq_usuario,
    title: row.psq_titulo,
    body: row.psq_cuerpo,
    data: row.psq_data ?? {},
    status: row.psq_estado as PushQueueStatus,
    attempts: row.psq_intentos,
    error: row.psq_error ?? null,
    scheduledAt: row.psq_programado_en,
    sentAt: row.psq_enviado_en ?? null,
    createdAt: row.psq_creado_en,
  };
}

function mapPushQueueToRow(queue: Partial<PushQueue>): Partial<PushQueueRow> {
  const row: Partial<PushQueueRow> = {};

  if (queue.id !== undefined) row.psq_id = queue.id;
  if (queue.notificationId !== undefined)
    row.psq_notificacion_id = queue.notificationId;
  if (queue.userId !== undefined) row.psq_usuario = queue.userId;
  if (queue.title !== undefined) row.psq_titulo = queue.title;
  if (queue.body !== undefined) row.psq_cuerpo = queue.body;
  if (queue.data !== undefined) row.psq_data = queue.data;
  if (queue.status !== undefined) row.psq_estado = queue.status;
  if (queue.attempts !== undefined) row.psq_intentos = queue.attempts;
  if (queue.error !== undefined) row.psq_error = queue.error;
  if (queue.scheduledAt !== undefined)
    row.psq_programado_en = queue.scheduledAt;
  if (queue.sentAt !== undefined) row.psq_enviado_en = queue.sentAt;

  return row;
}

export const PushQueueDatasource = {
  async getById(id: number): Promise<PushQueue | null> {
    const { data, error } = await db
      .from("push_queue")
      .select("*")
      .eq("psq_id", id)
      .maybeSingle();

    if (error) throw error;
    return data ? mapRowToPushQueue(data as PushQueueRow) : null;
  },

  async getPendingByUserId(userId: number): Promise<PushQueue[]> {
    const { data, error } = await db
      .from("push_queue")
      .select("*")
      .eq("psq_usuario", userId)
      .eq("psq_estado", "PENDING")
      .order("psq_programado_en", { ascending: true });

    if (error) throw error;
    return (data as PushQueueRow[]).map(mapRowToPushQueue);
  },

  async getByStatus(
    status: PushQueueStatus,
    limit?: number,
  ): Promise<PushQueue[]> {
    let query = db
      .from("push_queue")
      .select("*")
      .eq("psq_estado", status)
      .order("psq_programado_en", { ascending: true });

    if (limit) {
      query = query.limit(limit);
    }

    const { data, error } = await query;

    if (error) throw error;
    return (data as PushQueueRow[]).map(mapRowToPushQueue);
  },

  async create(
    queue: Omit<PushQueue, "id" | "createdAt" | "attempts" | "status">,
  ): Promise<PushQueue> {
    const payload = mapPushQueueToRow({
      ...queue,
      attempts: 0,
      status: "PENDING" as PushQueueStatus,
    });

    const { data, error } = await db
      .from("push_queue")
      .insert(payload)
      .select("*")
      .single();

    if (error) throw error;
    return mapRowToPushQueue(data as PushQueueRow);
  },

  async updateStatus(
    id: number,
    status: PushQueueStatus,
    error?: string | null,
  ): Promise<void> {
    const payload: Partial<PushQueueRow> = {
      psq_estado: status,
    };

    if (error !== undefined) {
      payload.psq_error = error;
    }

    const { error: updateError } = await db
      .from("push_queue")
      .update(payload)
      .eq("psq_id", id);

    if (updateError) throw updateError;
  },

  async markAsSent(id: number): Promise<void> {
    const { error } = await db
      .from("push_queue")
      .update({
        psq_estado: "SENT",
        psq_enviado_en: new Date().toISOString(),
      })
      .eq("psq_id", id);

    if (error) throw error;
  },

  async markAsFailed(id: number, errorMessage: string): Promise<void> {
    const { error } = await db
      .from("push_queue")
      .update({
        psq_estado: "FAILED",
        psq_error: errorMessage,
      })
      .eq("psq_id", id);

    if (error) throw error;
  },

  async incrementAttempts(id: number): Promise<void> {
    // Increment using RPC or raw SQL would be better, but for simplicity:
    const current = await this.getById(id);
    if (!current) throw new Error("Push queue item not found");

    const { error } = await db
      .from("push_queue")
      .update({
        psq_intentos: current.attempts + 1,
      })
      .eq("psq_id", id);

    if (error) throw error;
  },
};
