/**
 * Helper para debugging del sistema de anuncios
 * Uso: import { debugAds } from '@/features/ads/debug';
 *      await debugAds();
 */

import { supabase } from "@/lib/supabase/client";

export async function debugAds() {
  console.log("\n====================================");
  console.log("🐛 DEBUG: Sistema de Anuncios");
  console.log("====================================\n");

  try {
    // 1. Verificar sesión activa
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData?.session) {
      console.log("❌ No hay sesión activa");
      return;
    }

    // 2. Usuario autenticado
    const {
      data: { user: authUser },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !authUser) {
      console.log("❌ No hay usuario autenticado");
      console.log("Error:", authError?.message);
      return;
    }

    console.log("✅ Usuario autenticado");
    console.log("  - Auth UID:", authUser.id);
    console.log("  - Email:", authUser.email);

    // 2. Datos en tabla usuarios
    const { data: userData, error: userError } = await supabase
      .from("usuarios")
      .select("usr_id, usr_rol, usr_nombre, tipos_usuario(tpu_nombre)")
      .eq("usr_auth_uid", authUser.id)
      .single();

    if (userError || !userData) {
      console.log("\n❌ Usuario no encontrado en tabla usuarios");
      console.log("Error:", userError?.message);
      return;
    }

    console.log("\n✅ Datos del usuario en DB");
    console.log("  - usr_id:", userData.usr_id);
    console.log("  - usr_rol:", userData.usr_rol);
    console.log("  - Rol nombre:", (userData.tipos_usuario as any)?.tpu_nombre);
    console.log("  - Nombre:", userData.usr_nombre);

    const roleName = (userData.tipos_usuario as any)?.tpu_nombre;

    if (roleName !== "PLAYER") {
      console.log("\n⚠️  ADMIN detectado - NO debe ver anuncios");
      console.log("====================================\n");
      return;
    }

    // 3. Suscripción activa
    const { data: subscriptionData, error: subError } = await supabase
      .from("suscripciones")
      .select("scp_id, scp_plan, scp_estado, scp_fecha_inicio, scp_fecha_fin")
      .eq("scp_usuario", userData.usr_id)
      .in("scp_estado", ["ACTIVA", "PRUEBA", "EN_GRACIA"])
      .order("scp_fecha_inicio", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (subError) {
      console.log("\n❌ Error al buscar suscripción");
      console.log("Error:", subError.message);
    }

    if (!subscriptionData) {
      console.log("\n⚠️  Sin suscripción activa (FREE TIER)");
      console.log("✅ DEBE MOSTRAR ANUNCIOS");
      console.log("====================================\n");
      return;
    }

    console.log("\n✅ Suscripción encontrada");
    console.log("  - ID:", subscriptionData.scp_id);
    console.log("  - Plan:", subscriptionData.scp_plan);
    console.log("  - Estado:", subscriptionData.scp_estado);
    console.log("  - Fecha inicio:", subscriptionData.scp_fecha_inicio);
    console.log("  - Fecha fin:", subscriptionData.scp_fecha_fin);

    // 4. Límites del plan
    const { data: limitsData, error: limitsError } = await supabase
      .from("plan_limites")
      .select("*")
      .eq("pll_plan", subscriptionData.scp_plan)
      .single();

    if (limitsError || !limitsData) {
      console.log("\n❌ Error al buscar plan_limites");
      console.log("Error:", limitsError?.message);
      console.log("⚠️  Por seguridad: NO mostrar anuncios");
      console.log("====================================\n");
      return;
    }

    console.log("\n✅ Límites del plan");
    console.log("  - Muestra publicidad:", limitsData.pll_muestra_publicidad);
    console.log("  - Max equipos:", limitsData.pll_max_equipos);
    console.log("  - Max canchas:", limitsData.pll_max_canchas);

    // 5. Decisión final
    console.log("\n====================================");
    if (limitsData.pll_muestra_publicidad === "SI") {
      console.log("✅ DEBE MOSTRAR ANUNCIOS");
    } else {
      console.log("❌ NO debe mostrar anuncios (plan premium)");
    }
    console.log("====================================\n");
  } catch (error) {
    console.error("\n❌ Error inesperado:", error);
    console.log("====================================\n");
  }
}

/**
 * Hook para debugging rápido desde componente
 */
export function useDebugAds() {
  return { debugAds };
}
