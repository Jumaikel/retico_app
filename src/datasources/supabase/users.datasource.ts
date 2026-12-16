import { db } from "./supabase_db";

import type { User } from "@/types/entities/user.entity";
import { AuthProvider } from "@/types/enums/UserRole";

type UsersRow = {
  usr_id: number;
  usr_auth_uid?: string | null;
  usr_nombre: string;
  usr_apellido?: string | null;
  usr_email: string;
  usr_auth_provider?: string | null;
  usr_email_verificado?: string | null;
  usr_celular?: string | null;
  usr_codigo_pais?: string | null;
  usr_foto_perfil?: string | null;
  usr_fecha_registro?: string | null;
  usr_activo?: string | null;
  usr_rol: number;
};

const USER_COLUMNS =
  "usr_id, usr_auth_uid, usr_nombre, usr_apellido, usr_email, usr_auth_provider, usr_email_verificado, usr_celular, usr_codigo_pais, usr_foto_perfil, usr_fecha_registro, usr_activo, usr_rol";

function mapRowToUser(row: UsersRow): User {
  return {
    id: row.usr_id,
    authUid: row.usr_auth_uid ?? null,
    firstName: row.usr_nombre,
    lastName: row.usr_apellido ?? null,
    email: row.usr_email,
    authProvider: (row.usr_auth_provider as AuthProvider) ?? null,
    emailVerified: (row.usr_email_verificado as any) ?? null,
    phone: row.usr_celular ?? null,
    countryCode: row.usr_codigo_pais ?? null,
    profilePicture: row.usr_foto_perfil ?? null,
    registeredAt: row.usr_fecha_registro ?? null,
    active: (row.usr_activo as any) ?? null,
    roleId: row.usr_rol,
  };
}

function mapUserToRow(user: Partial<User>): Partial<UsersRow> {
  const row: Partial<UsersRow> = {};

  if (user.id !== undefined) row.usr_id = user.id;
  if (user.authUid !== undefined) row.usr_auth_uid = user.authUid;
  if (user.firstName !== undefined) row.usr_nombre = user.firstName;
  if (user.lastName !== undefined) row.usr_apellido = user.lastName;
  if (user.email !== undefined) row.usr_email = user.email;
  if (user.authProvider !== undefined)
    row.usr_auth_provider = user.authProvider;
  if (user.emailVerified !== undefined)
    row.usr_email_verificado = user.emailVerified;
  if (user.phone !== undefined) row.usr_celular = user.phone;
  if (user.countryCode !== undefined) row.usr_codigo_pais = user.countryCode;
  if (user.profilePicture !== undefined)
    row.usr_foto_perfil = user.profilePicture;
  if (user.registeredAt !== undefined)
    row.usr_fecha_registro = user.registeredAt;
  if (user.active !== undefined) row.usr_activo = user.active;
  if (user.roleId !== undefined) row.usr_rol = user.roleId;

  return row;
}

export const UsersDatasource = {
  async getById(id: number): Promise<User> {
    const { data, error } = await db
      .from("usuarios")
      .select(USER_COLUMNS)
      .eq("usr_id", id)
      .single();

    if (error) throw error;
    return mapRowToUser(data as UsersRow);
  },

  async getByEmail(email: string): Promise<User | null> {
    const { data, error } = await db
      .from("usuarios")
      .select(USER_COLUMNS)
      .eq("usr_email", email)
      .maybeSingle();

    if (error) throw error;
    return data ? mapRowToUser(data as UsersRow) : null;
  },

  async create(user: Omit<Partial<User>, "id">): Promise<User> {
    const payload = mapUserToRow(user);

    const { data, error } = await db
      .from("usuarios")
      .insert(payload)
      .select(USER_COLUMNS)
      .single();

    if (error) throw error;
    return mapRowToUser(data as UsersRow);
  },

  async upsert(user: Partial<User> & Pick<User, "id">): Promise<User> {
    const payload = mapUserToRow(user);

    const { data, error } = await db
      .from("usuarios")
      .upsert(payload, { onConflict: "usr_id" })
      .select(USER_COLUMNS)
      .single();

    if (error) throw error;
    return mapRowToUser(data as UsersRow);
  },

  async update(id: number, user: Partial<User>): Promise<User> {
    const payload = mapUserToRow(user);
    const { data, error } = await db
      .from("usuarios")
      .update(payload)
      .eq("usr_id", id)
      .select(USER_COLUMNS)
      .single();
    if (error) throw error;
    return mapRowToUser(data as UsersRow);
  },
};
