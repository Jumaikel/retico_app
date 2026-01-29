import { db } from "./supabase_db";
import type { PushToken } from "@/types/entities/push_token.entity";
import type { Platform } from "@/types/enums";

type PushTokensRow = {
  ptk_id: number;
  ptk_usuario: number;
  ptk_token: string;
  ptk_device_id?: string | null;
  ptk_platform?: string | null;
  ptk_activo: boolean;
  ptk_ultimo_uso_en: string;
  ptk_creado_en: string;
  ptk_actualizado_en: string;
};

function mapRowToPushToken(row: PushTokensRow): PushToken {
  return {
    id: row.ptk_id,
    userId: row.ptk_usuario,
    token: row.ptk_token,
    deviceId: row.ptk_device_id ?? null,
    platform: (row.ptk_platform as Platform) ?? null,
    active: row.ptk_activo,
    lastUsedAt: row.ptk_ultimo_uso_en,
    createdAt: row.ptk_creado_en,
    updatedAt: row.ptk_actualizado_en,
  };
}

function mapPushTokenToRow(token: Partial<PushToken>): Partial<PushTokensRow> {
  const row: Partial<PushTokensRow> = {};

  if (token.id !== undefined) row.ptk_id = token.id;
  if (token.userId !== undefined) row.ptk_usuario = token.userId;
  if (token.token !== undefined) row.ptk_token = token.token;
  if (token.deviceId !== undefined) row.ptk_device_id = token.deviceId;
  if (token.platform !== undefined) row.ptk_platform = token.platform;
  if (token.active !== undefined) row.ptk_activo = token.active;
  if (token.lastUsedAt !== undefined) row.ptk_ultimo_uso_en = token.lastUsedAt;

  return row;
}

export const PushTokensDatasource = {
  async getByUserId(userId: number): Promise<PushToken[]> {
    const { data, error } = await db
      .from("push_tokens")
      .select("*")
      .eq("ptk_usuario", userId)
      .eq("ptk_activo", true)
      .order("ptk_creado_en", { ascending: false });

    if (error) throw error;
    return (data as PushTokensRow[]).map(mapRowToPushToken);
  },

  async getById(id: number): Promise<PushToken | null> {
    const { data, error } = await db
      .from("push_tokens")
      .select("*")
      .eq("ptk_id", id)
      .maybeSingle();

    if (error) throw error;
    return data ? mapRowToPushToken(data as PushTokensRow) : null;
  },

  async create(
    token: Omit<PushToken, "id" | "createdAt" | "updatedAt">,
  ): Promise<PushToken> {
    const payload = mapPushTokenToRow(token);

    const { data, error } = await db
      .from("push_tokens")
      .insert(payload)
      .select("*")
      .single();

    if (error) throw error;
    return mapRowToPushToken(data as PushTokensRow);
  },

  async update(id: number, token: Partial<PushToken>): Promise<PushToken> {
    const payload = mapPushTokenToRow(token);

    const { data, error } = await db
      .from("push_tokens")
      .update(payload)
      .eq("ptk_id", id)
      .select("*")
      .single();

    if (error) throw error;
    return mapRowToPushToken(data as PushTokensRow);
  },

  async delete(id: number): Promise<void> {
    const { error } = await db.from("push_tokens").delete().eq("ptk_id", id);

    if (error) throw error;
  },

  async deactivate(id: number): Promise<void> {
    const { error } = await db
      .from("push_tokens")
      .update({ ptk_activo: false })
      .eq("ptk_id", id);

    if (error) throw error;
  },

  async updateLastUsed(id: number): Promise<void> {
    const { error } = await db
      .from("push_tokens")
      .update({ ptk_ultimo_uso_en: new Date().toISOString() })
      .eq("ptk_id", id);

    if (error) throw error;
  },

  async upsert(
    token: Omit<PushToken, "id" | "createdAt" | "updatedAt">,
  ): Promise<PushToken> {
    const payload = mapPushTokenToRow(token);

    const { data, error } = await db
      .from("push_tokens")
      .upsert(payload, {
        onConflict: "ptk_usuario,ptk_token",
        ignoreDuplicates: false,
      })
      .select("*")
      .single();

    if (error) throw error;
    return mapRowToPushToken(data as PushTokensRow);
  },
};
