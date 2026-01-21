import type { Reservation } from "@/types/entities/reservation.entity";
import { ReservationStatus } from "@/types/enums/ReservationStatus";

export interface ReservationsRepository {
  getAll(): Promise<Reservation[]>;
  getById(id: number): Promise<Reservation>;
  getByBookerId(bookerId: number): Promise<Reservation[]>;
  getByCourtId(courtId: number): Promise<Reservation[]>;
  getByDate(date: string, courtId: number): Promise<Reservation[]>;
  getNeedingOpponent(): Promise<Reservation[]>;
  create(
    reservation: Omit<Reservation, "id" | "createdAt">,
  ): Promise<Reservation>;
  update(
    id: number,
    reservation: Partial<Omit<Reservation, "id" | "createdAt">>,
  ): Promise<Reservation>;
  updateStatus(id: number, status: ReservationStatus): Promise<Reservation>;
  delete(id: number): Promise<void>;
}
