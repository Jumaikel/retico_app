import { db } from "./supabase.db";

import type { OAuthProvider } from "@/types/entities/oauth_provider.entity";

type OAuthProvidersRow = {
  oap_id: number;
  oap_nombre: string;
};

function mapRowToOAuthProvider(row: OAuthProvidersRow): OAuthProvider {
  return {
    id: row.oap_id,
    name: row.oap_nombre,
  };
}

function mapOAuthProviderToRow(
  provider: Partial<OAuthProvider>,
): Partial<OAuthProvidersRow> {
  const row: Partial<OAuthProvidersRow> = {};

  if (provider.id !== undefined) row.oap_id = provider.id;
  if (provider.name !== undefined) row.oap_nombre = provider.name;

  return row;
}

export const OAuthProvidersDatasource = {
  async getAll(): Promise<OAuthProvider[]> {
    const { data, error } = await db.from("oauth_proveedores").select("*");
    if (error) throw error;
    return (data as OAuthProvidersRow[]).map(mapRowToOAuthProvider);
  },

  async getById(id: number): Promise<OAuthProvider> {
    const { data, error } = await db
      .from("oauth_proveedores")
      .select("*")
      .eq("oap_id", id)
      .single();
    if (error) throw error;
    return mapRowToOAuthProvider(data as OAuthProvidersRow);
  },

  async getByName(name: string): Promise<OAuthProvider | null> {
    const { data, error } = await db
      .from("oauth_proveedores")
      .select("*")
      .eq("oap_nombre", name)
      .maybeSingle();
    if (error) throw error;
    return data ? mapRowToOAuthProvider(data as OAuthProvidersRow) : null;
  },
};
