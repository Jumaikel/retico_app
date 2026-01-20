import type { Plan } from "@/types/entities/plan.entity";

export interface PlansRepository {
  getAll(): Promise<Plan[]>;
  getById(id: number): Promise<Plan>;
  getByUserTypeId(userTypeId: number): Promise<Plan[]>;
  create(plan: Omit<Plan, "id">): Promise<Plan>;
  update(id: number, plan: Partial<Omit<Plan, "id">>): Promise<Plan>;
  delete(id: number): Promise<void>;
}
