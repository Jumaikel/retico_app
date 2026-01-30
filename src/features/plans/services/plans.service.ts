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
 * Verifica si el usuario tiene una suscripción activa
 */
export async function hasActiveSubscription(userId: number): Promise<boolean> {
  const subscription = await subscriptionsRepo.getActiveByUserId(userId);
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
 * Crea una nueva suscripción para el usuario
 */
export async function createSubscription(
  userId: number,
  planId: number,
): Promise<Subscription> {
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
export function isFreePlan(planName: string): boolean {
  return (
    planName.toLowerCase().includes("gratis") ||
    planName.toLowerCase().includes("free") ||
    planName.toLowerCase().includes("básico")
  );
}
