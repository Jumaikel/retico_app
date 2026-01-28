import type { ReservationsRepository } from "@/types/repositories/reservations.repository";
import type { Reservation } from "@/types/entities/reservation.entity";
import type { ReservationStatus } from "@/types/enums/ReservationStatus";
import { ReservationsDatasource } from "@/datasources/supabase/reservations.datasource";

export class ReservationsRepositoryImpl implements ReservationsRepository {
  getAll(): Promise<Reservation[]> {
    return ReservationsDatasource.getAll();
  }

  getById(id: number): Promise<Reservation> {
    return ReservationsDatasource.getById(id);
  }

  getByBookerId(bookerId: number): Promise<Reservation[]> {
    return ReservationsDatasource.getByBookerId(bookerId);
  }

  getByCourtId(courtId: number): Promise<Reservation[]> {
    return ReservationsDatasource.getByCourtId(courtId);
  }

  getByDate(date: string, courtId: number): Promise<Reservation[]> {
    return ReservationsDatasource.getByDate(date, courtId);
  }

  getNeedingOpponent(): Promise<Reservation[]> {
    return ReservationsDatasource.getNeedingOpponent();
  }

  create(
    reservation: Omit<Reservation, "id" | "createdAt">,
  ): Promise<Reservation> {
    return ReservationsDatasource.create(reservation);
  }

  update(
    id: number,
    reservation: Partial<Omit<Reservation, "id" | "createdAt">>,
  ): Promise<Reservation> {
    return ReservationsDatasource.update(id, reservation);
  }

  updateStatus(id: number, status: ReservationStatus): Promise<Reservation> {
    return ReservationsDatasource.updateStatus(id, status);
  }

  updatePayment(id: number, payment: number): Promise<Reservation> {
    return ReservationsDatasource.update(id, { payment });
  }

  delete(id: number): Promise<void> {
    return ReservationsDatasource.delete(id);
  }
}
