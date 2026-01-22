import type { SubscriptionsRepository } from "@/types/repositories/subscriptions.repository";
import type { Subscription } from "@/types/entities/subscription.entity";
import type { SubscriptionStatus } from "@/types/enums/SubscriptionStatus";
import { SubscriptionsDatasource } from "@/datasources/supabase/subscriptions.datasource";

export class SubscriptionsRepositoryImpl implements SubscriptionsRepository {
  getAll(): Promise<Subscription[]> {
    return SubscriptionsDatasource.getAll();
  }

  getById(id: number): Promise<Subscription> {
    return SubscriptionsDatasource.getById(id);
  }

  getByUserId(userId: number): Promise<Subscription[]> {
    return SubscriptionsDatasource.getByUserId(userId);
  }

  getActiveByUserId(userId: number): Promise<Subscription | null> {
    return SubscriptionsDatasource.getActiveByUserId(userId);
  }

  create(subscription: Omit<Subscription, "id">): Promise<Subscription> {
    return SubscriptionsDatasource.create(subscription);
  }

  update(
    id: number,
    subscription: Partial<Omit<Subscription, "id">>,
  ): Promise<Subscription> {
    return SubscriptionsDatasource.update(id, subscription);
  }

  updateStatus(id: number, status: SubscriptionStatus): Promise<Subscription> {
    return SubscriptionsDatasource.updateStatus(id, status);
  }

  delete(id: number): Promise<void> {
    return SubscriptionsDatasource.delete(id);
  }
}
