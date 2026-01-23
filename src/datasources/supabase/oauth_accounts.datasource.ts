import { db } from "./supabase_db";

import type { OAuthAccount } from "@/types/entities/oauth_account.entity";

type OAuthAccountsRow = {
  oac_id: number;
  oac_id_externo: string;
  oac_email: string;
  oac_nombre: string;
  oac_apellido?: string | null;
  oac_foto_perfil?: string | null;
  oac_fecha_vinculacion?: string | null;
  oac_usuario?: number | null;
  oac_oauth_proveedor: number;
};

function mapRowToOAuthAccount(row: OAuthAccountsRow): OAuthAccount {
  return {
    id: row.oac_id,
    externalId: row.oac_id_externo,
    email: row.oac_email,
    firstName: row.oac_nombre,
    lastName: row.oac_apellido ?? null,
    profilePicture: row.oac_foto_perfil ?? null,
    linkedAt: row.oac_fecha_vinculacion ?? null,
    userId: row.oac_usuario ?? null,
    providerId: row.oac_oauth_proveedor,
  };
}

function mapOAuthAccountToRow(
  account: Partial<OAuthAccount>,
): Partial<OAuthAccountsRow> {
  const row: Partial<OAuthAccountsRow> = {};

  if (account.id !== undefined) row.oac_id = account.id;
  if (account.externalId !== undefined) row.oac_id_externo = account.externalId;
  if (account.email !== undefined) row.oac_email = account.email;
  if (account.firstName !== undefined) row.oac_nombre = account.firstName;
  if (account.lastName !== undefined) row.oac_apellido = account.lastName;
  if (account.profilePicture !== undefined)
    row.oac_foto_perfil = account.profilePicture;
  if (account.linkedAt !== undefined)
    row.oac_fecha_vinculacion = account.linkedAt;
  if (account.userId !== undefined) row.oac_usuario = account.userId;
  if (account.providerId !== undefined)
    row.oac_oauth_proveedor = account.providerId;

  return row;
}

export const OAuthAccountsDatasource = {
  async getAll(): Promise<OAuthAccount[]> {
    const { data, error } = await db.from("oauth_cuentas").select("*");
    if (error) throw error;
    return (data as OAuthAccountsRow[]).map(mapRowToOAuthAccount);
  },

  async getById(id: number): Promise<OAuthAccount> {
    const { data, error } = await db
      .from("oauth_cuentas")
      .select("*")
      .eq("oac_id", id)
      .single();
    if (error) throw error;
    return mapRowToOAuthAccount(data as OAuthAccountsRow);
  },

  async getByUserId(userId: number): Promise<OAuthAccount[]> {
    const { data, error } = await db
      .from("oauth_cuentas")
      .select("*")
      .eq("oac_usuario", userId);
    if (error) throw error;
    return (data as OAuthAccountsRow[]).map(mapRowToOAuthAccount);
  },

  async getByProviderAndExternalId(
    providerId: number,
    externalId: string,
  ): Promise<OAuthAccount | null> {
    const { data, error } = await db
      .from("oauth_cuentas")
      .select("*")
      .eq("oac_id_externo", externalId)
      .eq("oac_oauth_proveedor", providerId)
      .maybeSingle();
    if (error) throw error;
    return data ? mapRowToOAuthAccount(data as OAuthAccountsRow) : null;
  },

  async create(account: Omit<OAuthAccount, "id">): Promise<OAuthAccount> {
    const payload = mapOAuthAccountToRow(account);
    const { data, error } = await db
      .from("oauth_cuentas")
      .insert(payload)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToOAuthAccount(data as OAuthAccountsRow);
  },

  async update(
    id: number,
    account: Partial<OAuthAccount>,
  ): Promise<OAuthAccount> {
    const payload = mapOAuthAccountToRow(account);
    const { data, error } = await db
      .from("oauth_cuentas")
      .update(payload)
      .eq("oac_id", id)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToOAuthAccount(data as OAuthAccountsRow);
  },

  async delete(id: number): Promise<void> {
    const { error } = await db.from("oauth_cuentas").delete().eq("oac_id", id);
    if (error) throw error;
  },
};
