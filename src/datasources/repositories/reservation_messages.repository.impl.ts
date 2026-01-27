import type { ReservationMessagesRepository } from "@/types/repositories/reservation_messages.repository";
import type { ReservationMessage } from "@/types/entities/reservation_message.entity";
import { ReservationMessagesDatasource } from "@/datasources/supabase/reservation_messages.datasource";

export class ReservationMessagesRepositoryImpl implements ReservationMessagesRepository {
  getByReservationId(reservationId: number): Promise<ReservationMessage[]> {
    return ReservationMessagesDatasource.getByReservationId(reservationId);
  }

  getById(id: number): Promise<ReservationMessage> {
    return ReservationMessagesDatasource.getById(id);
  }

  getUnreadByUserId(userId: number): Promise<ReservationMessage[]> {
    return ReservationMessagesDatasource.getUnreadByUserId(userId);
  }

  create(
    message: Omit<ReservationMessage, "id" | "date">,
  ): Promise<ReservationMessage> {
    return ReservationMessagesDatasource.create(message);
  }

  markAsRead(id: number): Promise<ReservationMessage> {
    return ReservationMessagesDatasource.markAsRead(id);
  }

  markAllReadByReservationId(reservationId: number): Promise<void> {
    return ReservationMessagesDatasource.markAllReadByReservationId(
      reservationId,
    );
  }

  delete(id: number): Promise<void> {
    return ReservationMessagesDatasource.delete(id);
  }
}
