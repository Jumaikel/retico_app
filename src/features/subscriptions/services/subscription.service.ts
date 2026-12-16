/**
 * Subscription Service
 * Servicio para gestión de suscripciones y pagos
 */

import { supabase } from "@/lib/supabase/client";
import { isFreePlan } from "@/features/plans/services";

/**
 * Interfaces
 */
export interface Subscription {
  id: number;
  fechaInicio: string;
  fechaFin: string | null;
  estado:
    | "ACTIVA"
    | "PENDIENTE_PAGO"
    | "CANCELADA"
    | "EXPIRADA"
    | "EN_GRACIA"
    | "SUSPENDIDA";
  planId: number;
  usuarioId: number;
  // Relaciones
  plan?: {
    id: number;
    nombre: string;
    descripcion: string | null;
    precio: number;
    tipo: "MENSUAL" | "ANUAL";
    duracion: number;
    tipoUsuario: number;
    paypalPlanId: string | null;
  };
}

export interface Payment {
  id: number;
  monto: number;
  metodo: "PAYPAL" | "TARJETA" | "TRANSFERENCIA";
  referenciaExterna: string | null;
  estado: "COMPLETADO" | "PENDIENTE" | "RECHAZADO" | "EN_PROCESO";
  fechaCreacion: string;
  suscripcionId: number;
}

/**
 * Obtener suscripción activa del usuario
 */
export async function getActiveSubscription(
  userId: number,
): Promise<Subscription | null> {
  const { data, error } = await supabase
    .from("suscripciones")
    .select(
      `
      scp_id,
      scp_fecha_inicio,
      scp_fecha_fin,
      scp_estado,
      scp_plan,
      scp_usuario,
      planes:scp_plan (
        pln_id,
        pln_nombre,
        pln_descripcion,
        pln_precio,
        pln_tipo,
        pln_duracion,
        pln_tipo_usuario,
        pln_paypal_plan_id
      )
    `,
    )
    .eq("scp_usuario", userId)
    .in("scp_estado", ["ACTIVA", "PENDIENTE_PAGO", "EN_GRACIA"])
    .order("scp_fecha_inicio", { ascending: false })
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const plan = Array.isArray(data.planes) ? data.planes[0] : data.planes;

  return {
    id: data.scp_id,
    fechaInicio: data.scp_fecha_inicio,
    fechaFin: data.scp_fecha_fin,
    estado: data.scp_estado,
    planId: data.scp_plan,
    usuarioId: data.scp_usuario,
    plan: plan
      ? {
          id: plan.pln_id,
          nombre: plan.pln_nombre,
          descripcion: plan.pln_descripcion,
          precio: plan.pln_precio,
          tipo: plan.pln_tipo,
          duracion: plan.pln_duracion,
          tipoUsuario: plan.pln_tipo_usuario,
          paypalPlanId: plan.pln_paypal_plan_id,
        }
      : undefined,
  };
}

/**
 * Obtener historial de pagos del usuario
 */
export async function getPaymentHistory(
  userId: number,
  limit = 10,
): Promise<Payment[]> {
  const { data, error } = await supabase
    .from("pagos")
    .select(
      `
      pgo_id,
      pgo_monto,
      pgo_metodo,
      pgo_referencia_externa,
      pgo_estado,
      pgo_fecha_creacion,
      pgo_suscripcion,
      suscripciones:pgo_suscripcion!inner (
        scp_usuario
      )
    `,
    )
    .eq("suscripciones.scp_usuario", userId)
    .order("pgo_fecha_creacion", { ascending: false })
    .limit(limit);

  if (error) throw error;

  return (data || []).map((p: any) => ({
    id: p.pgo_id,
    monto: p.pgo_monto,
    metodo: p.pgo_metodo,
    referenciaExterna: p.pgo_referencia_externa,
    estado: p.pgo_estado,
    fechaCreacion: p.pgo_fecha_creacion,
    suscripcionId: p.pgo_suscripcion,
  }));
}

/**
 * Cancelar suscripción
 */
export async function cancelSubscription(
  subscriptionId: number,
): Promise<void> {
  const { error } = await supabase
    .from("suscripciones")
    .update({
      scp_estado: "CANCELADA",
      scp_fecha_fin: new Date().toISOString().split("T")[0],
    })
    .eq("scp_id", subscriptionId);

  if (error) throw error;
}

/**
 * Reactivar suscripción de un plan gratuito
 * Los planes de pago se reactivan con un nuevo pago en PayPal
 */
export async function reactivateSubscription(
  subscriptionId: number,
): Promise<void> {
  const { data: current, error: currentError } = await supabase
    .from("suscripciones")
    .select("planes:scp_plan (pln_precio)")
    .eq("scp_id", subscriptionId)
    .single();

  if (currentError) throw currentError;

  const plan: any = Array.isArray(current.planes)
    ? current.planes[0]
    : current.planes;

  if (!plan || !isFreePlan({ price: plan.pln_precio })) {
    throw new Error("Este plan requiere un nuevo pago para reactivarse");
  }

  // Calcular nueva fecha fin (1 mes desde hoy)
  const fechaFin = new Date();
  fechaFin.setMonth(fechaFin.getMonth() + 1);

  const { error } = await supabase
    .from("suscripciones")
    .update({
      scp_estado: "ACTIVA",
      scp_fecha_fin: fechaFin.toISOString().split("T")[0],
    })
    .eq("scp_id", subscriptionId);

  if (error) throw error;
}

/**
 * Cambiar plan (upgrade/downgrade)
 */
export async function changePlan(
  currentSubscriptionId: number,
  newPlanId: number,
): Promise<number> {
  // 1. Cancelar suscripción actual
  await cancelSubscription(currentSubscriptionId);

  // 2. Crear nueva suscripción
  const { data: currentSub } = await supabase
    .from("suscripciones")
    .select("scp_usuario")
    .eq("scp_id", currentSubscriptionId)
    .single();

  if (!currentSub) throw new Error("Suscripción no encontrada");

  const today = new Date().toISOString().split("T")[0];
  const endDate = new Date();
  endDate.setMonth(endDate.getMonth() + 1);

  const { data: newSub, error } = await supabase
    .from("suscripciones")
    .insert({
      scp_fecha_inicio: today,
      scp_fecha_fin: endDate.toISOString().split("T")[0],
      scp_estado: "PENDIENTE_PAGO",
      scp_plan: newPlanId,
      scp_usuario: currentSub.scp_usuario,
    })
    .select("scp_id")
    .single();

  if (error) throw error;

  return newSub.scp_id;
}
