import { PaymentStatus } from "../enums/PaymentStatus";

export interface Payment {
  id: number;
  amount: number;
  method?: string | null;
  externalReference?: string | null;
  status: PaymentStatus;
  date?: string | null;
  subscriptionId: number;
}
