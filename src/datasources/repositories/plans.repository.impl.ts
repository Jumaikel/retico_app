import type { PlansRepository } from "@/types/repositories/plans.repository";
import type { Plan } from "@/types/entities/plan.entity";
import { PlansDatasource } from "@/datasources/supabase/plans.datasource";

export class PlansRepositoryImpl implements PlansRepository {
  getAll(): Promise<Plan[]> {
    return PlansDatasource.getAll();
  }

  getById(id: number): Promise<Plan> {
    return PlansDatasource.getById(id);
  }

  getByUserTypeId(userTypeId: number): Promise<Plan[]> {
    return PlansDatasource.getByUserTypeId(userTypeId);
  }

  create(plan: Omit<Plan, "id">): Promise<Plan> {
    return PlansDatasource.create(plan);
  }

  update(id: number, plan: Partial<Omit<Plan, "id">>): Promise<Plan> {
    return PlansDatasource.update(id, plan);
  }

  delete(id: number): Promise<void> {
    return PlansDatasource.delete(id);
  }
}
