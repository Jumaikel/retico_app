import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { HttpError } from "./http.ts";

/** Cliente con service role (omite RLS) */
export function createServiceClient() {
  return createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}

/**
 * Obtiene el usuario a partir del JWT de la petición.
 * La identidad nunca se toma del body.
 */
export async function requireActiveUser(
  req: Request,
  svc: ReturnType<typeof createServiceClient>,
): Promise<{ usr_id: number }> {
  const token = req.headers
    .get("Authorization")
    ?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) throw new HttpError(401, "Unauthorized");

  const { data, error } = await svc.auth.getUser(token);
  if (error || !data.user) throw new HttpError(401, "Unauthorized");

  const { data: usrRow, error: usrErr } = await svc
    .from("usuarios")
    .select("usr_id, usr_activo")
    .eq("usr_auth_uid", data.user.id)
    .maybeSingle();

  if (usrErr) console.error("User lookup error:", usrErr);
  if (usrErr || !usrRow) throw new HttpError(404, "User not found");
  if (usrRow.usr_activo !== "SI") throw new HttpError(403, "User inactive");

  return { usr_id: Number(usrRow.usr_id) };
}
