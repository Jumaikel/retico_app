import { db } from "./supabase_db";

import type { Notification } from "@/types/entities/notification.entity";

type NotificationsRow = {
  ntf_id: number;
  ntf_tipo: string;
  ntf_entidad?: string | null;
  ntf_entidad_id?: number | null;
  ntf_titulo: string;
  ntf_cuerpo?: string | null;
  ntf_leido_en?: string | null;
  ntf_creado_en?: string | null;
  ntf_usuario: number;
};

function mapRowToNotification(row: NotificationsRow): Notification {
  return {
    id: row.ntf_id,
    type: row.ntf_tipo,
    entity: row.ntf_entidad ?? null,
    entityId: row.ntf_entidad_id ?? null,
    title: row.ntf_titulo,
    body: row.ntf_cuerpo ?? null,
    readAt: row.ntf_leido_en ?? null,
    createdAt: row.ntf_creado_en ?? null,
    userId: row.ntf_usuario,
  };
}

function mapNotificationToRow(
  notification: Partial<Notification>,
): Partial<NotificationsRow> {
  const row: Partial<NotificationsRow> = {};

  if (notification.id !== undefined) row.ntf_id = notification.id;
  if (notification.type !== undefined) row.ntf_tipo = notification.type;
  if (notification.entity !== undefined) row.ntf_entidad = notification.entity;
  if (notification.entityId !== undefined)
    row.ntf_entidad_id = notification.entityId;
  if (notification.title !== undefined) row.ntf_titulo = notification.title;
  if (notification.body !== undefined) row.ntf_cuerpo = notification.body;
  if (notification.readAt !== undefined) row.ntf_leido_en = notification.readAt;
  if (notification.createdAt !== undefined)
    row.ntf_creado_en = notification.createdAt;
  if (notification.userId !== undefined) row.ntf_usuario = notification.userId;

  return row;
}

export const NotificationsDatasource = {
  async getAll(): Promise<Notification[]> {
    const { data, error } = await db.from("notificaciones").select("*");
    if (error) throw error;
    return (data as NotificationsRow[]).map(mapRowToNotification);
  },

  async getById(id: number): Promise<Notification> {
    const { data, error } = await db
      .from("notificaciones")
      .select("*")
      .eq("ntf_id", id)
      .single();
    if (error) throw error;
    return mapRowToNotification(data as NotificationsRow);
  },

  async getByUserId(userId: number): Promise<Notification[]> {
    const { data, error } = await db
      .from("notificaciones")
      .select("*")
      .eq("ntf_usuario", userId)
      .order("ntf_creado_en", { ascending: false });
    if (error) throw error;
    return (data as NotificationsRow[]).map(mapRowToNotification);
  },

  async getByUserIdPaginated(
    userId: number,
    options?: { limit?: number; offset?: number }
  ): Promise<Notification[]> {
    const limit = options?.limit ?? 20;
    const offset = options?.offset ?? 0;

    const { data, error } = await db
      .from("notificaciones")
      .select("*")
      .eq("ntf_usuario", userId)
      .order("ntf_creado_en", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;
    return (data as NotificationsRow[]).map(mapRowToNotification);
  },

  async getUnreadByUserId(userId: number): Promise<Notification[]> {
    const { data, error } = await db
      .from("notificaciones")
      .select("*")
      .eq("ntf_usuario", userId)
      .is("ntf_leido_en", null)
      .order("ntf_creado_en", { ascending: false });
    if (error) throw error;
    return (data as NotificationsRow[]).map(mapRowToNotification);
  },

  async countUnread(userId: number): Promise<number> {
    const { count, error } = await db
      .from("notificaciones")
      .select("*", { count: "exact", head: true })
      .eq("ntf_usuario", userId)
      .is("ntf_leido_en", null);

    if (error) throw error;
    return count ?? 0;
  },

  async create(notification: Omit<Notification, "id">): Promise<Notification> {
    const payload = mapNotificationToRow(notification);
    const { data, error } = await db
      .from("notificaciones")
      .insert(payload)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToNotification(data as NotificationsRow);
  },

  async update(
    id: number,
    notification: Partial<Notification>,
  ): Promise<Notification> {
    const payload = mapNotificationToRow(notification);
    const { data, error } = await db
      .from("notificaciones")
      .update(payload)
      .eq("ntf_id", id)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToNotification(data as NotificationsRow);
  },

  async markAsRead(id: number): Promise<Notification> {
    const { data, error } = await db
      .from("notificaciones")
      .update({ ntf_leido_en: new Date().toISOString() })
      .eq("ntf_id", id)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToNotification(data as NotificationsRow);
  },

  async markAllAsReadByUserId(userId: number): Promise<void> {
    const { error } = await db
      .from("notificaciones")
      .update({ ntf_leido_en: new Date().toISOString() })
      .eq("ntf_usuario", userId)
      .is("ntf_leido_en", null);
    if (error) throw error;
  },

  async delete(id: number): Promise<void> {
    const { error } = await db.from("notificaciones").delete().eq("ntf_id", id);
    if (error) throw error;
  },
};
