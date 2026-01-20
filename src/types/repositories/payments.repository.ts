import type { Payment } from "@/types/entities/payment.entity";
import { PaymentStatus } from "@/types/enums/PaymentStatus";

export interface PaymentsRepository {
  getAll(): Promise<Payment[]>;
  getById(id: number): Promise<Payment>;
  getBySubscriptionId(subscriptionId: number): Promise<Payment[]>;
  getByExternalReference(externalReference: string): Promise<Payment | null>;
  create(payment: Omit<Payment, "id" | "date">): Promise<Payment>;
  updateStatus(id: number, status: PaymentStatus): Promise<Payment>;
  delete(id: number): Promise<void>;
}
