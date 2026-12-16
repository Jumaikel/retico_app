import { HttpError } from "./http.ts";

const PAYPAL_BASE = Deno.env.get("PAYPAL_BASE")!;
const PAYPAL_CLIENT_ID = Deno.env.get("PAYPAL_CLIENT_ID")!;
const PAYPAL_SECRET = Deno.env.get("PAYPAL_SECRET")!;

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
  if (!res.ok) {
    console.error("PayPal token error:", res.status, data?.error);
    throw new HttpError(400, "PayPal token error");
  }
  return data.access_token as string;
}

/**
 * Llama a la API de PayPal con un token de aplicación
 */
export async function paypalRequest(path: string, init: RequestInit = {}) {
  const token = await getPaypalAccessToken();
  const res = await fetch(`${PAYPAL_BASE}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });
  const data = await res.json();
  if (!res.ok) {
    console.error(
      "PayPal request error:",
      res.status,
      data?.name,
      data?.debug_id,
    );
    throw new HttpError(502, "PayPal request failed");
  }
  return data;
}
