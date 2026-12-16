const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

/** Error cuyo mensaje es seguro devolver al cliente */
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...CORS_HEADERS },
  });
}

/**
 * Envuelve un handler POST: resuelve CORS y evita filtrar detalles internos
 */
export function servePost(handler: (req: Request) => Promise<Response>) {
  Deno.serve(async (req) => {
    if (req.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }
    if (req.method !== "POST")
      return json({ error: "Method not allowed" }, 405);

    try {
      return await handler(req);
    } catch (e) {
      if (e instanceof HttpError) {
        return json({ ok: false, error: e.message }, e.status);
      }
      console.error("Edge function error:", e);
      return json({ ok: false, error: "Internal error" }, 500);
    }
  });
}
