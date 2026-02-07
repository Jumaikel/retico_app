import { db } from "./supabase_db";

import type { Subscription } from "@/types/entities/subscription.entity";
import type { SubscriptionStatus } from "@/types/enums/SubscriptionStatus";

type SubscriptionsRow = {
  scp_id: number;
  scp_fecha_inicio: string;
  scp_fecha_fin?: string | null;
  scp_estado: string;
  scp_plan: number;
  scp_usuario: number;
};

function mapRowToSubscription(row: SubscriptionsRow): Subscription {
  return {
    id: row.scp_id,
    startDate: row.scp_fecha_inicio,
    endDate: row.scp_fecha_fin ?? null,
    status: row.scp_estado as any,
    planId: row.scp_plan,
    userId: row.scp_usuario,
  };
}

function mapSubscriptionToRow(
  subscription: Partial<Subscription>,
): Partial<SubscriptionsRow> {
  const row: Partial<SubscriptionsRow> = {};

  if (subscription.id !== undefined) row.scp_id = subscription.id;
  if (subscription.startDate !== undefined)
    row.scp_fecha_inicio = subscription.startDate;
  if (subscription.endDate !== undefined)
    row.scp_fecha_fin = subscription.endDate;
  if (subscription.status !== undefined) row.scp_estado = subscription.status;
  if (subscription.planId !== undefined) row.scp_plan = subscription.planId;
  if (subscription.userId !== undefined) row.scp_usuario = subscription.userId;

  return row;
}

export const SubscriptionsDatasource = {
  async getAll(): Promise<Subscription[]> {
    const { data, error } = await db.from("suscripciones").select("*");
    if (error) throw error;
    return (data as SubscriptionsRow[]).map(mapRowToSubscription);
  },

  async getById(id: number): Promise<Subscription> {
    const { data, error } = await db
      .from("suscripciones")
      .select("*")
      .eq("scp_id", id)
      .single();
    if (error) throw error;
    return mapRowToSubscription(data as SubscriptionsRow);
  },

  async getByUserId(userId: number): Promise<Subscription[]> {
    const { data, error } = await db
      .from("suscripciones")
      .select("*")
      .eq("scp_usuario", userId)
      .order("scp_fecha_inicio", { ascending: false });
    if (error) throw error;
    return (data as SubscriptionsRow[]).map(mapRowToSubscription);
  },

  async getActiveByUserId(userId: number): Promise<Subscription | null> {
    const { data, error } = await db
      .from("suscripciones")
      .select("*")
      .eq("scp_usuario", userId)
      .in("scp_estado", ["ACTIVA", "PENDIENTE_PAGO", "EN_GRACIA"])
      .order("scp_fecha_inicio", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    return data ? mapRowToSubscription(data as SubscriptionsRow) : null;
  },

  async create(subscription: Omit<Subscription, "id">): Promise<Subscription> {
    const payload = mapSubscriptionToRow(subscription);
    const { data, error } = await db
      .from("suscripciones")
      .insert(payload)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToSubscription(data as SubscriptionsRow);
  },

  async update(
    id: number,
    subscription: Partial<Subscription>,
  ): Promise<Subscription> {
    const payload = mapSubscriptionToRow(subscription);
    const { data, error } = await db
      .from("suscripciones")
      .update(payload)
      .eq("scp_id", id)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToSubscription(data as SubscriptionsRow);
  },

  async updateStatus(
    id: number,
    status: SubscriptionStatus,
  ): Promise<Subscription> {
    const { data, error } = await db
      .from("suscripciones")
      .update({ scp_estado: status })
      .eq("scp_id", id)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToSubscription(data as SubscriptionsRow);
  },

  async delete(id: number): Promise<void> {
    const { error } = await db.from("suscripciones").delete().eq("scp_id", id);
    if (error) throw error;
  },
};
