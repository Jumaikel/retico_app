/**
 * Profile Services
 * Servicios para el módulo de perfil conectados a Supabase
 */

import { db } from "@/datasources/supabase/supabase_db";
import { UsersDatasource } from "@/datasources/supabase/users.datasource";
import {
  UserProfileSchema,
  UpdateProfilePayloadSchema,
  SubscriptionViewModelSchema,
  type UserProfile,
  type UpdateProfilePayload,
  type SubscriptionViewModel,
} from "../schemas/profile.schema";

// ============================================================================
// TIPOS INTERNOS
// ============================================================================

interface SubscriptionRow {
  scp_id: number;
  scp_fecha_inicio: string;
  scp_fecha_fin: string | null;
  scp_estado: string;
  scp_plan: number;
  scp_usuario: number;
}

interface PlanRow {
  pln_id: number;
  pln_nombre: string;
  pln_descripcion: string | null;
  pln_precio: number;
  pln_tipo: string;
  pln_tipo_usuario: number;
}

interface PlanLimitsRow {
  pll_plan: number;
  pll_max_equipos: number | null;
  pll_muestra_publicidad: string;
  pll_max_canchas: number | null;
}

// ============================================================================
// SERVICIOS
// ============================================================================

export const ProfileService = {
  /**
   * Obtiene el perfil del usuario actual
   */
  async getMyProfile(userId: number): Promise<UserProfile> {
    const user = await UsersDatasource.getById(userId);

    // Validar con Zod
    const parsed = UserProfileSchema.parse(user);
    return parsed;
  },

  /**
   * Actualiza el perfil del usuario
   */
  async updateMyProfile(
    userId: number,
    payload: UpdateProfilePayload,
  ): Promise<UserProfile> {
    // Validar payload
    const validatedPayload = UpdateProfilePayloadSchema.parse(payload);

    // Actualizar en DB
    const updated = await UsersDatasource.update(userId, {
      firstName: validatedPayload.firstName,
      lastName: validatedPayload.lastName,
      phone: validatedPayload.phone,
      countryCode: validatedPayload.countryCode,
    });

    // Validar respuesta
    const parsed = UserProfileSchema.parse(updated);
    return parsed;
  },

  /**
   * Obtiene la suscripción activa del usuario con plan y límites
   */
  async getMySubscription(userId: number): Promise<SubscriptionViewModel> {
    // 1. Buscar suscripción activa
    const { data: subscriptionData, error: subError } = await db
      .from("suscripciones")
      .select("*")
      .eq("scp_usuario", userId)
      .eq("scp_estado", "ACTIVA")
      .order("scp_fecha_inicio", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (subError) throw subError;

    // Si no hay suscripción activa, retornar plan FREE por defecto
    if (!subscriptionData) {
      return buildFreeSubscriptionViewModel();
    }

    const subscription = subscriptionData as SubscriptionRow;

    // 2. Obtener datos del plan
    const { data: planData, error: planError } = await db
      .from("planes")
      .select("*")
      .eq("pln_id", subscription.scp_plan)
      .single();

    if (planError) throw planError;

    const plan = planData as PlanRow;

    // 3. Obtener límites del plan
    const { data: limitsData, error: limitsError } = await db
      .from("plan_limites")
      .select("*")
      .eq("pll_plan", plan.pln_id)
      .maybeSingle();

    if (limitsError) throw limitsError;

    const limits = limitsData as PlanLimitsRow | null;

    // 4. Construir ViewModel
    const viewModel: SubscriptionViewModel = {
      subscription: {
        id: subscription.scp_id,
        startDate: subscription.scp_fecha_inicio,
        endDate: subscription.scp_fecha_fin,
        status: subscription.scp_estado as any,
        planId: subscription.scp_plan,
        userId: subscription.scp_usuario,
      },
      plan: {
        id: plan.pln_id,
        name: plan.pln_nombre,
        description: plan.pln_descripcion,
        price: plan.pln_precio,
        type: plan.pln_tipo as any,
        userTypeId: plan.pln_tipo_usuario,
      },
      limits: limits
        ? {
            planId: limits.pll_plan,
            maxTeams: limits.pll_max_equipos,
            showsAds: limits.pll_muestra_publicidad as any,
            maxCourts: limits.pll_max_canchas,
          }
        : null,
      // Campos derivados
      planName: plan.pln_nombre,
      hasAds: limits?.pll_muestra_publicidad === "SI",
      maxTeams: limits?.pll_max_equipos ?? null,
      isActive: true,
    };

    // Validar con Zod
    return SubscriptionViewModelSchema.parse(viewModel);
  },
};

/**
 * Construye un ViewModel para usuario sin suscripción (FREE)
 */
function buildFreeSubscriptionViewModel(): SubscriptionViewModel {
  return {
    subscription: null,
    plan: null,
    limits: null,
    planName: "Plan Gratuito",
    hasAds: true,
    maxTeams: 1,
    isActive: false,
  };
}

export default ProfileService;
