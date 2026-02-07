import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const PAYPAL_BASE = Deno.env.get("PAYPAL_BASE")!;
const PAYPAL_CLIENT_ID = Deno.env.get("PAYPAL_CLIENT_ID")!;
const PAYPAL_SECRET = Deno.env.get("PAYPAL_SECRET")!;
const APP_RETURN_URL = Deno.env.get("APP_RETURN_URL")!;
const APP_CANCEL_URL = Deno.env.get("APP_CANCEL_URL")!;

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    },
  });
}

async function getPaypalAccessToken() {
  const auth = btoa(`${PAYPAL_CLIENT_ID}:${PAYPAL_SECRET}`);
  const res = await fetch(`${PAYPAL_BASE}/v1/oauth2/token`, {
    method: "POST",
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=client_credentials",
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`PayPal token error: ${JSON.stringify(data)}`);
  return data.access_token as string;
}

async function paypalCreateSubscription(token: string, planId: string, customId: string) {
  const res = await fetch(`${PAYPAL_BASE}/v1/billing/subscriptions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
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
  const data = await res.json();
  if (!res.ok) throw new Error(`PayPal create subscription error: ${JSON.stringify(data)}`);

  const approve = (data.links ?? []).find((l: any) => l.rel === "approve")?.href;
  if (!approve) throw new Error("PayPal did not return approve link.");

  return { subscriptionId: data.id as string, approvalUrl: approve as string, raw: data };
}

Deno.serve(async (req) => {
  console.log("🚀 paypal-create-subscription v2.0 - NO JWT validation");
  
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
      },
    });
  }

  try {
    if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

    const body = await req.json().catch(() => ({}));
    const { pln_id, usr_auth_uid } = body;

    console.log("📥 Request received:", { pln_id, usr_auth_uid: usr_auth_uid?.substring(0, 8) + "..." });

    if (!pln_id) return json({ error: "pln_id is required" }, 400);
    if (!usr_auth_uid) return json({ error: "usr_auth_uid is required" }, 400);

    // Service client (bypass RLS)
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const svc = createClient(supabaseUrl, serviceKey);

    // 1) Buscar usuario por auth_uid
    const { data: usrRow, error: usrDbErr } = await svc
      .from("usuarios")
      .select("usr_id, usr_activo")
      .eq("usr_auth_uid", usr_auth_uid)
      .maybeSingle();

    if (usrDbErr || !usrRow) {
      console.error("User lookup error:", usrDbErr);
      return json({ error: "User not found in usuarios" }, 404);
    }

    if (usrRow.usr_activo !== "SI") return json({ error: "User inactive" }, 403);

    const usr_id = usrRow.usr_id as number;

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
      return json({ error: "This plan is free. No PayPal subscription needed." }, 400);
    }

    if (!plan.pln_paypal_plan_id) {
      return json({ error: "Plan missing PayPal plan id (pln_paypal_plan_id)" }, 400);
    }

    // 3) Prevenir múltiples suscripciones activas
    const { data: activeSubs } = await svc
      .from("suscripciones")
      .select("scp_id, scp_estado")
      .eq("scp_usuario", usr_id)
      .in("scp_estado", ["ACTIVA", "PENDIENTE_PAGO", "EN_GRACIA", "SUSPENDIDA"]);

    if ((activeSubs ?? []).length > 0) {
      return json({ error: "User already has an active/pending subscription" }, 409);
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
    const token = await getPaypalAccessToken();
    const customId = `scp:${scp_id}|usr:${usr_id}|pgo:${pgo_id}`;
    const { subscriptionId, approvalUrl } = await paypalCreateSubscription(
      token,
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
  } catch (e) {
    console.error("Edge function error:", e);
    return json({ ok: false, error: String(e) }, 400);
  }
});
