import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createServiceClient, requireActiveUser } from "../_shared/auth.ts";
import { HttpError, json, servePost } from "../_shared/http.ts";
import { paypalRequest } from "../_shared/paypal.ts";

const SUBSCRIPTION_ID_PATTERN = /^[A-Z0-9-]{3,64}$/i;

servePost(async (req) => {
  const { subscription_id } = await req.json().catch(() => ({}));
  if (
    typeof subscription_id !== "string" ||
    !SUBSCRIPTION_ID_PATTERN.test(subscription_id)
  ) {
    throw new HttpError(400, "subscription_id is required");
  }

  // Identificar al usuario por su JWT
  const svc = createServiceClient();
  const { usr_id } = await requireActiveUser(req, svc);

  // Resolver scp_id por pago ancla, solo si la suscripción es del usuario
  const { data: anchor, error: anchErr } = await svc
    .from("pagos")
    .select(
      "pgo_suscripcion, suscripciones:pgo_suscripcion!inner (scp_usuario)",
    )
    .eq("pgo_referencia_externa", subscription_id)
    .eq("suscripciones.scp_usuario", usr_id)
    .limit(1)
    .maybeSingle();

  if (anchErr) console.error("Payment lookup error:", anchErr);
  if (anchErr || !anchor?.pgo_suscripcion) {
    throw new HttpError(
      404,
      "DB subscription not found for this subscription_id",
    );
  }

  const scp_id = Number(anchor.pgo_suscripcion);

  // Consultar PayPal
  const sub = await paypalRequest(
    `/v1/billing/subscriptions/${encodeURIComponent(subscription_id)}`,
  );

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
});
