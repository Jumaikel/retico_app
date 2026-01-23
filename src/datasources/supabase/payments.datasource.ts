import { db } from "./supabase_db";

import type { Payment } from "@/types/entities/payment.entity";
import type { PaymentStatus } from "@/types/enums/PaymentStatus";

type PaymentsRow = {
  pgo_id: number;
  pgo_monto: number;
  pgo_metodo?: string | null;
  pgo_referencia_externa?: string | null;
  pgo_estado: string;
  pgo_fecha?: string | null;
  pgo_suscripcion: number;
};

function mapRowToPayment(row: PaymentsRow): Payment {
  return {
    id: row.pgo_id,
    amount: row.pgo_monto,
    method: row.pgo_metodo ?? null,
    externalReference: row.pgo_referencia_externa ?? null,
    status: row.pgo_estado as any,
    date: row.pgo_fecha ?? null,
    subscriptionId: row.pgo_suscripcion,
  };
}

function mapPaymentToRow(payment: Partial<Payment>): Partial<PaymentsRow> {
  const row: Partial<PaymentsRow> = {};

  if (payment.id !== undefined) row.pgo_id = payment.id;
  if (payment.amount !== undefined) row.pgo_monto = payment.amount;
  if (payment.method !== undefined) row.pgo_metodo = payment.method;
  if (payment.externalReference !== undefined)
    row.pgo_referencia_externa = payment.externalReference;
  if (payment.status !== undefined) row.pgo_estado = payment.status;
  if (payment.date !== undefined) row.pgo_fecha = payment.date;
  if (payment.subscriptionId !== undefined)
    row.pgo_suscripcion = payment.subscriptionId;

  return row;
}

export const PaymentsDatasource = {
  async getAll(): Promise<Payment[]> {
    const { data, error } = await db.from("pagos").select("*");
    if (error) throw error;
    return (data as PaymentsRow[]).map(mapRowToPayment);
  },

  async getById(id: number): Promise<Payment> {
    const { data, error } = await db
      .from("pagos")
      .select("*")
      .eq("pgo_id", id)
      .single();
    if (error) throw error;
    return mapRowToPayment(data as PaymentsRow);
  },

  async getBySubscriptionId(subscriptionId: number): Promise<Payment[]> {
    const { data, error } = await db
      .from("pagos")
      .select("*")
      .eq("pgo_suscripcion", subscriptionId)
      .order("pgo_fecha", { ascending: false });
    if (error) throw error;
    return (data as PaymentsRow[]).map(mapRowToPayment);
  },

  async getByExternalReference(reference: string): Promise<Payment | null> {
    const { data, error } = await db
      .from("pagos")
      .select("*")
      .eq("pgo_referencia_externa", reference)
      .maybeSingle();
    if (error) throw error;
    return data ? mapRowToPayment(data as PaymentsRow) : null;
  },

  async create(payment: Omit<Payment, "id" | "date">): Promise<Payment> {
    const payload = mapPaymentToRow(payment);
    const { data, error } = await db
      .from("pagos")
      .insert(payload)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToPayment(data as PaymentsRow);
  },

  async update(id: number, payment: Partial<Payment>): Promise<Payment> {
    const payload = mapPaymentToRow(payment);
    const { data, error } = await db
      .from("pagos")
      .update(payload)
      .eq("pgo_id", id)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToPayment(data as PaymentsRow);
  },

  async updateStatus(id: number, status: PaymentStatus): Promise<Payment> {
    const { data, error } = await db
      .from("pagos")
      .update({ pgo_estado: status })
      .eq("pgo_id", id)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToPayment(data as PaymentsRow);
  },

  async delete(id: number): Promise<void> {
    const { error } = await db.from("pagos").delete().eq("pgo_id", id);
    if (error) throw error;
  },
};
