import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const PAYPAL_BASE = Deno.env.get("PAYPAL_BASE")!;
const PAYPAL_CLIENT_ID = Deno.env.get("PAYPAL_CLIENT_ID")!;
const PAYPAL_SECRET = Deno.env.get("PAYPAL_SECRET")!;

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers":
        "authorization, x-client-info, apikey, content-type",
    },
  });
}

async function getPaypalAccessToken() {
  const auth = btoa(`${PAYPAL_CLIENT_ID}:${PAYPAL_SECRET}`);
  const res = await fetch(`${PAYPAL_BASE}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`PayPal token error: ${JSON.stringify(data)}`);
  return data.access_token as string;
}

async function getSubscription(token: string, subscriptionId: string) {
  const res = await fetch(
    `${PAYPAL_BASE}/v1/billing/subscriptions/${subscriptionId}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  const data = await res.json();
  if (!res.ok)
    throw new Error(`PayPal get subscription error: ${JSON.stringify(data)}`);
  return data;
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers":
          "authorization, x-client-info, apikey, content-type",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
      },
    });
  }

  try {
    if (req.method !== "POST")
      return json({ error: "Method not allowed" }, 405);

    const { subscription_id, usr_auth_uid } = await req
      .json()
      .catch(() => ({}));
    if (!subscription_id)
      return json({ error: "subscription_id is required" }, 400);
    if (!usr_auth_uid) return json({ error: "usr_auth_uid is required" }, 400);

    // Service client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const svc = createClient(supabaseUrl, serviceKey);

    // Verificar que el usuario existe y está activo
    const { data: usrRow, error: usrDbErr } = await svc
      .from("usuarios")
      .select("usr_id, usr_activo")
      .eq("usr_auth_uid", usr_auth_uid)
      .maybeSingle();

    if (usrDbErr || !usrRow) {
      console.error("User lookup error:", usrDbErr);
      return json({ error: "User not found" }, 404);
    }

    // Resolver scp_id por pago ancla
    const { data: anchor, error: anchErr } = await svc
      .from("pagos")
      .select("pgo_suscripcion")
      .eq("pgo_referencia_externa", subscription_id)
      .maybeSingle();

    if (anchErr || !anchor?.pgo_suscripcion) {
      return json(
        { error: "DB subscription not found for this subscription_id" },
        404,
      );
    }

    const scp_id = Number(anchor.pgo_suscripcion);

    // Consultar PayPal
    const token = await getPaypalAccessToken();
    const sub = await getSubscription(token, subscription_id);

    const status = String(sub.status || "").toUpperCase();
    // PayPal status típico: ACTIVE, CANCELLED, SUSPENDED, APPROVAL_PENDING, EXPIRED
    let newEstado: string | null = null;

    if (status === "ACTIVE") newEstado = "ACTIVA";
    else if (status === "CANCELLED") newEstado = "CANCELADA";
    else if (status === "SUSPENDED") newEstado = "SUSPENDIDA";
    else if (status === "APPROVAL_PENDING") newEstado = "PENDIENTE_PAGO";
    else if (status === "EXPIRED") newEstado = "EXPIRADA";

    if (newEstado) {
      await svc
        .from("suscripciones")
        .update({ scp_estado: newEstado })
        .eq("scp_id", scp_id);
    }

    return json({
      ok: true,
      scp_id,
      paypal_status: status,
      mapped_estado: newEstado,
      subscription_id: sub.id,
    });
  } catch (e) {
    return json({ ok: false, error: String(e) }, 400);
  }
});
