import type { PlanLimit } from "@/types/entities/plan_limit.entity";

export interface PlanLimitsRepository {
  getByPlanId(planId: number): Promise<PlanLimit | null>;
  upsert(limit: Omit<PlanLimit, "id">): Promise<PlanLimit>;
  delete(id: number): Promise<void>;
}
