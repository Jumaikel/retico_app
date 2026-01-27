import { YesNo } from "../enums/UserRole";

export interface ReservationMessage {
  id: number;
  message: string;
  date?: string | null;
  read?: YesNo | null;
  reservationId: number;
  userId: number;
}
