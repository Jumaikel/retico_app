import type { ReservationTeam } from "@/types/entities/reservation_team.entity";
import { YesNo } from "@/types/enums/UserRole";

export interface ReservationTeamsRepository {
  getByReservationId(reservationId: number): Promise<ReservationTeam[]>;
  getByTeamId(teamId: number): Promise<ReservationTeam[]>;
  create(reservationTeam: ReservationTeam): Promise<ReservationTeam>;
  updatePresence(
    reservationId: number,
    teamId: number,
    present: YesNo,
  ): Promise<ReservationTeam>;
  delete(reservationId: number, teamId: number): Promise<void>;
}
