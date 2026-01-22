import type { PaymentsRepository } from "@/types/repositories/payments.repository";
import type { Payment } from "@/types/entities/payment.entity";
import type { PaymentStatus } from "@/types/enums/PaymentStatus";
import { PaymentsDatasource } from "@/datasources/supabase/payments.datasource";

export class PaymentsRepositoryImpl implements PaymentsRepository {
  getAll(): Promise<Payment[]> {
    return PaymentsDatasource.getAll();
  }

  getById(id: number): Promise<Payment> {
    return PaymentsDatasource.getById(id);
  }

  getBySubscriptionId(subscriptionId: number): Promise<Payment[]> {
    return PaymentsDatasource.getBySubscriptionId(subscriptionId);
  }

  getByExternalReference(externalReference: string): Promise<Payment | null> {
    return PaymentsDatasource.getByExternalReference(externalReference);
  }

  create(payment: Omit<Payment, "id" | "date">): Promise<Payment> {
    return PaymentsDatasource.create(payment);
  }

  updateStatus(id: number, status: PaymentStatus): Promise<Payment> {
    return PaymentsDatasource.updateStatus(id, status);
  }

  delete(id: number): Promise<void> {
    return PaymentsDatasource.delete(id);
  }
}
