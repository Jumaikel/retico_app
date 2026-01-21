import type { MatchApplication } from "@/types/entities/match_application.entity";
import { MatchStatus } from "@/types/enums/ProposalStatus";

export interface MatchApplicationsRepository {
  getAll(): Promise<MatchApplication[]>;
  getById(id: number): Promise<MatchApplication>;
  getByReservationId(reservationId: number): Promise<MatchApplication[]>;
  getByUserId(userId: number): Promise<MatchApplication[]>;
  getByReservationAndUserId(
    reservationId: number,
    userId: number,
  ): Promise<MatchApplication | null>;
  create(
    application: Omit<MatchApplication, "id" | "date">,
  ): Promise<MatchApplication>;
  updateStatus(id: number, status: MatchStatus): Promise<MatchApplication>;
  delete(id: number): Promise<void>;
}
