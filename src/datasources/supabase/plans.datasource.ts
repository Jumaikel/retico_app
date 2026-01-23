import { db } from "./supabase_db";

import type { Plan } from "@/types/entities/plan.entity";

type PlansRow = {
  pln_id: number;
  pln_nombre: string;
  pln_descripcion?: string | null;
  pln_precio: number;
  pln_tipo?: string | null;
  pln_tipo_usuario: number;
};

function mapRowToPlan(row: PlansRow): Plan {
  return {
    id: row.pln_id,
    name: row.pln_nombre,
    description: row.pln_descripcion ?? null,
    price: row.pln_precio,
    type: (row.pln_tipo as any) ?? null,
    userTypeId: row.pln_tipo_usuario,
  };
}

function mapPlanToRow(plan: Partial<Plan>): Partial<PlansRow> {
  const row: Partial<PlansRow> = {};

  if (plan.id !== undefined) row.pln_id = plan.id;
  if (plan.name !== undefined) row.pln_nombre = plan.name;
  if (plan.description !== undefined) row.pln_descripcion = plan.description;
  if (plan.price !== undefined) row.pln_precio = plan.price;
  if (plan.type !== undefined) row.pln_tipo = plan.type;
  if (plan.userTypeId !== undefined) row.pln_tipo_usuario = plan.userTypeId;

  return row;
}

export const PlansDatasource = {
  async getAll(): Promise<Plan[]> {
    const { data, error } = await db.from("planes").select("*");
    if (error) throw error;
    return (data as PlansRow[]).map(mapRowToPlan);
  },

  async getById(id: number): Promise<Plan> {
    const { data, error } = await db
      .from("planes")
      .select("*")
      .eq("pln_id", id)
      .single();
    if (error) throw error;
    return mapRowToPlan(data as PlansRow);
  },

  async getByUserTypeId(userTypeId: number): Promise<Plan[]> {
    const { data, error } = await db
      .from("planes")
      .select("*")
      .eq("pln_tipo_usuario", userTypeId);
    if (error) throw error;
    return (data as PlansRow[]).map(mapRowToPlan);
  },

  async create(plan: Omit<Plan, "id">): Promise<Plan> {
    const payload = mapPlanToRow(plan);
    const { data, error } = await db
      .from("planes")
      .insert(payload)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToPlan(data as PlansRow);
  },

  async update(id: number, plan: Partial<Plan>): Promise<Plan> {
    const payload = mapPlanToRow(plan);
    const { data, error } = await db
      .from("planes")
      .update(payload)
      .eq("pln_id", id)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToPlan(data as PlansRow);
  },

  async delete(id: number): Promise<void> {
    const { error } = await db.from("planes").delete().eq("pln_id", id);
    if (error) throw error;
  },
};
