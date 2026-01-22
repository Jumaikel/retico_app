import { PlanType } from "../enums/SubscriptionStatus";

export interface Plan {
  id: number;
  name: string;
  description?: string | null;
  price: number;
  type?: PlanType | null;
  userTypeId: number;
}
