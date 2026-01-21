import type { TeamPlayersRepository } from "@/types/repositories/team_players.repository";
import type { TeamPlayer } from "@/types/entities/team_player.entity";
import type { RequestStatus } from "@/types/entities/common";
import { TeamPlayersDatasource } from "@/datasources/supabase/team_players.datasource";

export class TeamPlayersRepositoryImpl implements TeamPlayersRepository {
  getByTeamId(teamId: number): Promise<TeamPlayer[]> {
    return TeamPlayersDatasource.getByTeamId(teamId);
  }

  getByPlayerId(playerId: number): Promise<TeamPlayer[]> {
    return TeamPlayersDatasource.getByPlayerId(playerId);
  }

  getByTeamAndStatus(
    teamId: number,
    status: RequestStatus,
  ): Promise<TeamPlayer[]> {
    return TeamPlayersDatasource.getByTeamAndStatus(teamId, status);
  }

  create(teamPlayer: Omit<TeamPlayer, "joinedAt">): Promise<TeamPlayer> {
    return TeamPlayersDatasource.create(teamPlayer);
  }

  updateStatus(
    playerId: number,
    teamId: number,
    status: RequestStatus,
  ): Promise<TeamPlayer> {
    return TeamPlayersDatasource.updateStatus(playerId, teamId, status);
  }

  delete(playerId: number, teamId: number): Promise<void> {
    return TeamPlayersDatasource.delete(playerId, teamId);
  }
}
