import { db } from "./supabase.db";

import type { UserType } from "@/types/entities/user_type.entity";

type UserTypesRow = {
  tpu_id: number;
  tpu_nombre: string;
};

function mapRowToUserType(row: UserTypesRow): UserType {
  return {
    id: row.tpu_id,
    name: row.tpu_nombre,
  };
}

function mapUserTypeToRow(userType: Partial<UserType>): Partial<UserTypesRow> {
  const row: Partial<UserTypesRow> = {};

  if (userType.id !== undefined) row.tpu_id = userType.id;
  if (userType.name !== undefined) row.tpu_nombre = userType.name;

  return row;
}

export const UserTypesDatasource = {
  async getAll(): Promise<UserType[]> {
    const { data, error } = await db.from("tipos_usuario").select("*");
    if (error) throw error;
    return (data as UserTypesRow[]).map(mapRowToUserType);
  },

  async getById(id: number): Promise<UserType> {
    const { data, error } = await db
      .from("tipos_usuario")
      .select("*")
      .eq("tpu_id", id)
      .single();
    if (error) throw error;
    return mapRowToUserType(data as UserTypesRow);
  },

  async getByName(name: string): Promise<UserType | null> {
    const { data, error } = await db
      .from("tipos_usuario")
      .select("*")
      .eq("tpu_nombre", name)
      .maybeSingle();
    if (error) throw error;
    return data ? mapRowToUserType(data as UserTypesRow) : null;
  },
};
