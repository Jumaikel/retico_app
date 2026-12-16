import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createServiceClient, requireActiveUser } from "../_shared/auth.ts";
import { HttpError, json, servePost } from "../_shared/http.ts";
import { paypalRequest } from "../_shared/paypal.ts";

const APP_RETURN_URL = Deno.env.get("APP_RETURN_URL")!;
const APP_CANCEL_URL = Deno.env.get("APP_CANCEL_URL")!;

async function paypalCreateSubscription(planId: string, customId: string) {
  const data = await paypalRequest("/v1/billing/subscriptions", {
    method: "POST",
    body: JSON.stringify({
      plan_id: planId,
      custom_id: customId,
      application_context: {
        brand_name: "ReTico",
        locale: "es-MX",
        shipping_preference: "NO_SHIPPING",
        user_action: "SUBSCRIBE_NOW",
        return_url: APP_RETURN_URL,
        cancel_url: APP_CANCEL_URL,
      },
    }),
  });

  const approve = (data.links ?? []).find(
    (l: any) => l.rel === "approve",
  )?.href;
  if (!approve) throw new Error("PayPal did not return approve link.");

  return { subscriptionId: data.id as string, approvalUrl: approve as string };
}

servePost(async (req) => {
  const { pln_id } = await req.json().catch(() => ({}));
  if (!Number.isInteger(pln_id)) throw new HttpError(400, "pln_id is required");

  // 1) Identificar al usuario por su JWT
  const svc = createServiceClient();
  const { usr_id } = await requireActiveUser(req, svc);

  // 2) Validar plan
  const { data: plan, error: planErr } = await svc
    .from("planes")
    .select("pln_id, pln_precio, pln_tipo, pln_paypal_plan_id")
    .eq("pln_id", pln_id)
    .maybeSingle();

  if (planErr || !plan) {
    console.error("Plan lookup error:", planErr);
    return json({ error: "Plan not found" }, 404);
  }

  if (Number(plan.pln_precio) <= 0) {
    return json(
      { error: "This plan is free. No PayPal subscription needed." },
      400,
    );
  }

  if (!plan.pln_paypal_plan_id) {
    return json(
      { error: "Plan missing PayPal plan id (pln_paypal_plan_id)" },
      400,
    );
  }

  // 3) Prevenir múltiples suscripciones activas
  const { data: activeSubs } = await svc
    .from("suscripciones")
    .select("scp_id, scp_estado")
    .eq("scp_usuario", usr_id)
    .in("scp_estado", ["ACTIVA", "PENDIENTE_PAGO", "EN_GRACIA", "SUSPENDIDA"]);

  if ((activeSubs ?? []).length > 0) {
    return json(
      { error: "User already has an active/pending subscription" },
      409,
    );
  }

  // 4) Crear suscripción en BD (pendiente)
  const today = new Date().toISOString().slice(0, 10);

  const { data: scpInsert, error: scpErr } = await svc
    .from("suscripciones")
    .insert({
      scp_fecha_inicio: today,
      scp_fecha_fin: null,
      scp_estado: "PENDIENTE_PAGO",
      scp_plan: plan.pln_id,
      scp_usuario: usr_id,
    })
    .select("scp_id")
    .single();

  if (scpErr) {
    console.error("Subscription insert error:", scpErr);
    throw new Error(`DB suscripciones insert error: ${scpErr.message}`);
  }

  const scp_id = scpInsert.scp_id as number;

  // 5) Crear pago "ancla" (en proceso)
  const { data: pgoInsert, error: pgoErr } = await svc
    .from("pagos")
    .insert({
      pgo_monto: plan.pln_precio,
      pgo_metodo: "PAYPAL",
      pgo_referencia_externa: null,
      pgo_estado: "EN_PROCESO",
      pgo_suscripcion: scp_id,
    })
    .select("pgo_id")
    .single();

  if (pgoErr) {
    console.error("Payment insert error:", pgoErr);
    throw new Error(`DB pagos insert error: ${pgoErr.message}`);
  }

  const pgo_id = pgoInsert.pgo_id as number;

  // 6) Crear suscripción PayPal
  const customId = `scp:${scp_id}|usr:${usr_id}|pgo:${pgo_id}`;
  const { subscriptionId, approvalUrl } = await paypalCreateSubscription(
    plan.pln_paypal_plan_id,
    customId,
  );

  // 7) Guardar subscriptionId en pago ancla
  const { error: updErr } = await svc
    .from("pagos")
    .update({ pgo_referencia_externa: subscriptionId })
    .eq("pgo_id", pgo_id);

  if (updErr) {
    console.error("Payment update error:", updErr);
    throw new Error(`DB pagos update error: ${updErr.message}`);
  }

  return json({
    ok: true,
    scp_id,
    pgo_id,
    subscription_id: subscriptionId,
    approval_url: approvalUrl,
  });
});
