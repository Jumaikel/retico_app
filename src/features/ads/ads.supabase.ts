/**
 * Lógica de negocio para determinar si un usuario puede ver anuncios
 * Basado en las tablas: usuarios, suscripciones, planes, plan_limites
 */

import { supabase } from "@/lib/supabase/client";
import type { UserAdsPermissions } from "./ads.types";

/**
 * Determina si el usuario actual puede ver anuncios según:
 * 1) Su rol (debe ser PLAYER)
 * 2) Su suscripción activa/prueba/en_gracia
 * 3) plan_limites.pll_muestra_publicidad = 'SI'
 */
export async function getUserAdsPermissions(): Promise<UserAdsPermissions | null> {
  try {
    // 1. Verificar si hay una sesión activa
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData?.session) {
      console.warn("[Ads] No active session");
      return null;
    }

    // 2. Obtener usuario actual de Supabase Auth
    const {
      data: { user: authUser },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !authUser) {
      console.warn("[Ads] No auth user found:", authError?.message);
      return null;
    }

    // 2. Obtener usr_id y usr_rol desde tabla usuarios
    const { data: userData, error: userError } = await supabase
      .from("usuarios")
      .select("usr_id, usr_rol, tipos_usuario(tpu_nombre)")
      .eq("usr_auth_uid", authUser.id)
      .single();

    if (userError || !userData) {
      console.warn("[Ads] User not found in DB:", userError?.message);
      return null;
    }

    const userId = userData.usr_id.toString();
    const roleName = (userData.tipos_usuario as any)?.tpu_nombre || "UNKNOWN";

    // 3. Si NO es PLAYER, nunca mostrar anuncios
    if (roleName !== "PLAYER") {
      return {
        userId,
        role: roleName,
        canShowAds: false,
      };
    }

    // 4. Buscar suscripción vigente (ACTIVA, PRUEBA, EN_GRACIA)
    const { data: subscriptionData, error: subError } = await supabase
      .from("suscripciones")
      .select("scp_plan, scp_estado")
      .eq("scp_usuario", userData.usr_id)
      .in("scp_estado", ["ACTIVA", "PRUEBA", "EN_GRACIA"])
      .order("scp_fecha_inicio", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (subError) {
      console.warn("[Ads] Error fetching subscription:", subError.message);
      // Por seguridad, si hay error, no mostrar ads
      return {
        userId,
        role: roleName,
        canShowAds: false,
      };
    }

    if (!subscriptionData) {
      // Sin suscripción vigente -> asumimos que SÍ debe ver ads (free tier)
      console.log(
        "[Ads] No active subscription found -> showing ads (free tier)",
      );
      return {
        userId,
        role: roleName,
        canShowAds: true,
      };
    }

    // 5. Obtener plan_limites para ver si muestra publicidad
    const { data: limitsData, error: limitsError } = await supabase
      .from("plan_limites")
      .select("pll_muestra_publicidad")
      .eq("pll_plan", subscriptionData.scp_plan)
      .single();

    if (limitsError || !limitsData) {
      console.warn("[Ads] Error fetching plan limits:", limitsError?.message);
      // Por seguridad, si no podemos verificar, NO mostrar ads
      return {
        userId,
        role: roleName,
        canShowAds: false,
      };
    }

    // 6. Determinar si muestra publicidad
    const canShowAds = limitsData.pll_muestra_publicidad === "SI";

    return {
      userId,
      role: roleName,
      canShowAds,
    };
  } catch (error) {
    console.error("[Ads] Unexpected error in getUserAdsPermissions:", error);
    return null;
  }
}
