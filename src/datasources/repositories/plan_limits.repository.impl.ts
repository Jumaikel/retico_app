import type { PlanLimitsRepository } from "@/types/repositories/plan_limits.repository";
import type { PlanLimit } from "@/types/entities/plan_limit.entity";
import { PlanLimitsDatasource } from "@/datasources/supabase/plan_limits.datasource";

export class PlanLimitsRepositoryImpl implements PlanLimitsRepository {
  getByPlanId(planId: number): Promise<PlanLimit | null> {
    return PlanLimitsDatasource.getByPlanId(planId);
  }

  upsert(limit: Omit<PlanLimit, "id">): Promise<PlanLimit> {
    return PlanLimitsDatasource.upsert(limit);
  }

  delete(id: number): Promise<void> {
    return PlanLimitsDatasource.delete(id);
  }
}
