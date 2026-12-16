import { Plan } from "@/types/entities/plan.entity";
import { Subscription } from "@/types/entities/subscription.entity";
import { PlanLimit } from "@/types/entities/plan_limit.entity";
import { PlansRepositoryImpl } from "@/datasources/repositories/plans.repository.impl";
import { SubscriptionsRepositoryImpl } from "@/datasources/repositories/subscriptions.repository.impl";
import { PlanLimitsRepositoryImpl } from "@/datasources/repositories/plan_limits.repository.impl";
import { SubscriptionStatus } from "@/types/enums/SubscriptionStatus";

const plansRepo = new PlansRepositoryImpl();
const subscriptionsRepo = new SubscriptionsRepositoryImpl();
const planLimitsRepo = new PlanLimitsRepositoryImpl();

export interface PlanWithLimits extends Plan {
  limits?: PlanLimit | null;
}

/**
 * Obtiene todos los planes disponibles para un tipo de usuario
 */
export async function getPlansByUserType(
  userTypeId: number,
): Promise<PlanWithLimits[]> {
  const plans = await plansRepo.getByUserTypeId(userTypeId);

  // Obtener límites para cada plan
  const plansWithLimits = await Promise.all(
    plans.map(async (plan) => {
      const limits = await planLimitsRepo.getByPlanId(plan.id);
      return {
        ...plan,
        limits,
      };
    }),
  );

  return plansWithLimits;
}

/**
 * Verifica si el usuario tiene una suscripción activa o pendiente de pago
 * Permitimos acceso con PENDIENTE_PAGO para que el usuario pueda completar el pago
 */
export async function hasActiveSubscription(userId: number): Promise<boolean> {
  const subscription = await subscriptionsRepo.getActiveByUserId(userId);
  // Permitir acceso si tiene ACTIVA, PENDIENTE_PAGO, o EN_GRACIA
  return subscription !== null;
}

/**
 * Obtiene la suscripción activa del usuario
 */
export async function getActiveSubscription(
  userId: number,
): Promise<Subscription | null> {
  return await subscriptionsRepo.getActiveByUserId(userId);
}

/**
 * Activa un plan gratuito para el usuario
 * Los planes de pago solo se activan desde el flujo de PayPal
 */
export async function createSubscription(
  userId: number,
  planId: number,
): Promise<Subscription> {
  const plan = await plansRepo.getById(planId);
  if (!isFreePlan(plan)) {
    throw new Error("Este plan requiere pago");
  }

  const now = new Date();
  const oneYearLater = new Date();
  oneYearLater.setFullYear(now.getFullYear() + 1);

  const subscription: Omit<Subscription, "id"> = {
    userId,
    planId,
    startDate: now.toISOString().split("T")[0],
    endDate: oneYearLater.toISOString().split("T")[0],
    status: SubscriptionStatus.ACTIVE,
  };

  return await subscriptionsRepo.create(subscription);
}

/**
 * Verifica si un plan es gratuito
 */
export function isFreePlan(plan: Pick<Plan, "price">): boolean {
  return Number(plan.price) === 0;
}

/**
 * Obtiene los límites del plan activo del usuario
 */
export async function getUserPlanLimits(
  userId: number,
): Promise<PlanLimit | null> {
  const subscription = await getActiveSubscription(userId);
  if (!subscription) return null;

  return await planLimitsRepo.getByPlanId(subscription.planId);
}

/**
 * Verifica si el usuario puede crear más canchas según su plan
 * @param userId ID del usuario
 * @param currentCourtsCount Número actual de canchas del usuario
 * @returns objeto con canCreate (boolean) y maxCourts (number | null)
 */
export async function canCreateCourt(
  userId: number,
  currentCourtsCount: number,
): Promise<{ canCreate: boolean; maxCourts: number | null }> {
  const limits = await getUserPlanLimits(userId);

  // Si no hay límites o maxCourts es NULL, puede crear sin límite
  if (!limits || limits.maxCourts == null) {
    return { canCreate: true, maxCourts: null };
  }

  // Verificar si ha alcanzado el límite
  const canCreate = currentCourtsCount < limits.maxCourts;
  return { canCreate, maxCourts: limits.maxCourts };
}

/**
 * Verifica si el usuario puede activar otra cancha según su plan
 * @param userId ID del usuario
 * @param currentActiveCourtsCount Número actual de canchas activas
 * @returns objeto con canActivate (boolean) y maxCourts (number | null)
 */
export async function canActivateCourt(
  userId: number,
  currentActiveCourtsCount: number,
): Promise<{ canActivate: boolean; maxCourts: number | null }> {
  const limits = await getUserPlanLimits(userId);

  // Si no hay límites o maxCourts es NULL, puede activar sin límite
  if (!limits || limits.maxCourts == null) {
    return { canActivate: true, maxCourts: null };
  }

  // Verificar si ha alcanzado el límite de canchas activas
  const canActivate = currentActiveCourtsCount < limits.maxCourts;
  return { canActivate, maxCourts: limits.maxCourts };
}

/**
 * Verifica si el plan del usuario permite crear canchas verificadas
 * @param userId ID del usuario
 * @returns true si el plan permite canchas verificadas, false en caso contrario
 */
export async function canCreateVerifiedCourt(userId: number): Promise<boolean> {
  const limits = await getUserPlanLimits(userId);

  // Si no hay límites, no puede crear canchas verificadas
  if (!limits) {
    return false;
  }

  // Verificar si el plan permite canchas verificadas
  return limits.verifiedCourts === "SI";
}
