/**
 * Hook para obtener y gestionar la suscripción activa del usuario
 */

import { useState, useEffect } from "react";
import { SubscriptionsRepositoryImpl } from "@/datasources/repositories/subscriptions.repository.impl";
import { PlansRepositoryImpl } from "@/datasources/repositories/plans.repository.impl";
import { PlanLimitsRepositoryImpl } from "@/datasources/repositories/plan_limits.repository.impl";
import { Subscription } from "@/types/entities/subscription.entity";
import { Plan } from "@/types/entities/plan.entity";
import { PlanLimit } from "@/types/entities/plan_limit.entity";

const subscriptionsRepo = new SubscriptionsRepositoryImpl();
const plansRepo = new PlansRepositoryImpl();
const planLimitsRepo = new PlanLimitsRepositoryImpl();

export interface ActiveSubscriptionData {
  subscription: Subscription;
  plan: Plan;
  limits: PlanLimit | null;
}

interface UseActiveSubscriptionResult {
  data: ActiveSubscriptionData | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useActiveSubscription(
  userId: number | undefined,
): UseActiveSubscriptionResult {
  const [data, setData] = useState<ActiveSubscriptionData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSubscriptionData = async () => {
      if (!userId) {
        setData(null);
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);

        // Obtener suscripción activa
        const subscription = await subscriptionsRepo.getActiveByUserId(userId);

        if (!subscription) {
          setData(null);
          setIsLoading(false);
          return;
        }

        // Obtener datos del plan
        const plan = await plansRepo.getById(subscription.planId);

        // Obtener límites del plan
        const limits = await planLimitsRepo.getByPlanId(plan.id);

        setData({
          subscription,
          plan,
          limits,
        });
      } catch (err: any) {
        console.error("Error al obtener suscripción activa:", err);
        setError(err.message || "Error al cargar datos de suscripción");
        setData(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSubscriptionData();
  }, [userId]);

  const refetch = async () => {
    if (!userId) {
      setData(null);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      // Obtener suscripción activa
      const subscription = await subscriptionsRepo.getActiveByUserId(userId);

      if (!subscription) {
        setData(null);
        setIsLoading(false);
        return;
      }

      // Obtener datos del plan
      const plan = await plansRepo.getById(subscription.planId);

      // Obtener límites del plan
      const limits = await planLimitsRepo.getByPlanId(plan.id);

      setData({
        subscription,
        plan,
        limits,
      });
    } catch (err: any) {
      console.error("Error al obtener suscripción activa:", err);
      setError(err.message || "Error al cargar datos de suscripción");
      setData(null);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    data,
    isLoading,
    error,
    refetch,
  };
}
