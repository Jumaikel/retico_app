import type { Subscription } from "@/types/entities/subscription.entity";
import { SubscriptionStatus } from "@/types/enums/SubscriptionStatus";

export interface SubscriptionsRepository {
  getAll(): Promise<Subscription[]>;
  getById(id: number): Promise<Subscription>;
  getByUserId(userId: number): Promise<Subscription[]>;
  getActiveByUserId(userId: number): Promise<Subscription | null>;
  create(subscription: Omit<Subscription, "id">): Promise<Subscription>;
  update(
    id: number,
    subscription: Partial<Omit<Subscription, "id">>,
  ): Promise<Subscription>;
  updateStatus(id: number, status: SubscriptionStatus): Promise<Subscription>;
  delete(id: number): Promise<void>;
}
