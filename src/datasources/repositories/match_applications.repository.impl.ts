import type { MatchApplicationsRepository } from "@/types/repositories/match_applications.repository";
import type { MatchApplication } from "@/types/entities/match_application.entity";
import type { MatchStatus } from "@/types/entities/common";
import { MatchApplicationsDatasource } from "@/datasources/supabase/match_applications.datasource";

export class MatchApplicationsRepositoryImpl implements MatchApplicationsRepository {
  getAll(): Promise<MatchApplication[]> {
    return MatchApplicationsDatasource.getAll();
  }

  getById(id: number): Promise<MatchApplication> {
    return MatchApplicationsDatasource.getById(id);
  }

  getByReservationId(reservationId: number): Promise<MatchApplication[]> {
    return MatchApplicationsDatasource.getByReservationId(reservationId);
  }

  getByUserId(userId: number): Promise<MatchApplication[]> {
    return MatchApplicationsDatasource.getByUserId(userId);
  }

  getByReservationAndUserId(
    reservationId: number,
    userId: number,
  ): Promise<MatchApplication | null> {
    return MatchApplicationsDatasource.getByReservationAndUserId(
      reservationId,
      userId,
    );
  }

  create(
    application: Omit<MatchApplication, "id" | "date">,
  ): Promise<MatchApplication> {
    return MatchApplicationsDatasource.create(application);
  }

  updateStatus(id: number, status: MatchStatus): Promise<MatchApplication> {
    return MatchApplicationsDatasource.updateStatus(id, status);
  }

  delete(id: number): Promise<void> {
    return MatchApplicationsDatasource.delete(id);
  }
}
