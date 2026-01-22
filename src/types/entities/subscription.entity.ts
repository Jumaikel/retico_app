import { SubscriptionStatus } from "../enums/SubscriptionStatus";

export interface Subscription {
  id: number;
  startDate: string; // date -> string format YYYY-MM-DD
  endDate?: string | null; // date -> string format YYYY-MM-DD
  status: SubscriptionStatus;
  planId: number;
  userId: number;
}
