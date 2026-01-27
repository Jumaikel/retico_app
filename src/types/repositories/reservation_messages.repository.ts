import type { ReservationMessage } from "@/types/entities/reservation_message.entity";

export interface ReservationMessagesRepository {
  getByReservationId(reservationId: number): Promise<ReservationMessage[]>;
  getById(id: number): Promise<ReservationMessage>;
  getUnreadByUserId(userId: number): Promise<ReservationMessage[]>;
  create(
    message: Omit<ReservationMessage, "id" | "date">,
  ): Promise<ReservationMessage>;
  markAsRead(id: number): Promise<ReservationMessage>;
  markAllReadByReservationId(reservationId: number): Promise<void>;
  delete(id: number): Promise<void>;
}
