import type { ReservationTeamsRepository } from "@/types/repositories/reservation_teams.repository";
import type { ReservationTeam } from "@/types/entities/reservation_team.entity";
import type { YesNo } from "@/types/entities/common";
import { ReservationTeamsDatasource } from "@/datasources/supabase/reservation_teams.datasource";

export class ReservationTeamsRepositoryImpl implements ReservationTeamsRepository {
  getByReservationId(reservationId: number): Promise<ReservationTeam[]> {
    return ReservationTeamsDatasource.getByReservationId(reservationId);
  }

  getByTeamId(teamId: number): Promise<ReservationTeam[]> {
    return ReservationTeamsDatasource.getByTeamId(teamId);
  }

  create(reservationTeam: ReservationTeam): Promise<ReservationTeam> {
    return ReservationTeamsDatasource.create(reservationTeam);
  }

  updatePresence(
    reservationId: number,
    teamId: number,
    present: YesNo,
  ): Promise<ReservationTeam> {
    return ReservationTeamsDatasource.updatePresence(
      reservationId,
      teamId,
      present,
    );
  }

  delete(reservationId: number, teamId: number): Promise<void> {
    return ReservationTeamsDatasource.delete(reservationId, teamId);
  }
}
