import { db } from "./supabase_db";

import type { PlanLimit } from "@/types/entities/plan_limit.entity";

type PlanLimitsRow = {
  pll_max_equipos?: number | null;
  pll_mostrar_ads: string;
  pll_max_canchas?: number | null;
  pll_canchas_verificadas?: string | null;
  pll_plan: number;
};

function mapRowToPlanLimit(row: PlanLimitsRow): PlanLimit {
  return {
    maxTeams: row.pll_max_equipos ?? null,
    showAds: row.pll_mostrar_ads as any,
    maxCourts: row.pll_max_canchas ?? null,
    verifiedCourts: (row.pll_canchas_verificadas as any) ?? null,
    planId: row.pll_plan,
  };
}

function mapPlanLimitToRow(limit: Partial<PlanLimit>): Partial<PlanLimitsRow> {
  const row: Partial<PlanLimitsRow> = {};

  if (limit.maxTeams !== undefined) row.pll_max_equipos = limit.maxTeams;
  if (limit.showAds !== undefined) row.pll_mostrar_ads = limit.showAds;
  if (limit.maxCourts !== undefined) row.pll_max_canchas = limit.maxCourts;
  if (limit.verifiedCourts !== undefined) row.pll_canchas_verificadas = limit.verifiedCourts;
  if (limit.planId !== undefined) row.pll_plan = limit.planId;

  return row;
}

export const PlanLimitsDatasource = {
  async getByPlanId(planId: number): Promise<PlanLimit | null> {
    const { data, error } = await db
      .from("plan_limites")
      .select("*")
      .eq("pll_plan", planId)
      .maybeSingle();
    if (error) throw error;
    return data ? mapRowToPlanLimit(data as PlanLimitsRow) : null;
  },

  async create(limit: PlanLimit): Promise<PlanLimit> {
    const payload = mapPlanLimitToRow(limit);
    const { data, error } = await db
      .from("plan_limites")
      .insert(payload)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToPlanLimit(data as PlanLimitsRow);
  },

  async update(planId: number, limit: Partial<PlanLimit>): Promise<PlanLimit> {
    const payload = mapPlanLimitToRow(limit);
    const { data, error } = await db
      .from("plan_limites")
      .update(payload)
      .eq("pll_plan", planId)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToPlanLimit(data as PlanLimitsRow);
  },

  async upsert(limit: PlanLimit): Promise<PlanLimit> {
    const payload = mapPlanLimitToRow(limit);
    const { data, error } = await db
      .from("plan_limites")
      .upsert(payload, { onConflict: "pll_plan" })
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToPlanLimit(data as PlanLimitsRow);
  },

  async delete(planId: number): Promise<void> {
    const { error } = await db
      .from("plan_limites")
      .delete()
      .eq("pll_plan", planId);
    if (error) throw error;
  },
};
