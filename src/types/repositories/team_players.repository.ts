import type { TeamPlayer } from "@/types/entities/team_player.entity";
import { TeamMemberStatus } from "@/types/enums/ProposalStatus";

// Alias para compatibilidad con el código existente
type RequestStatus = TeamMemberStatus;

export interface TeamPlayersRepository {
  getByTeamId(teamId: number): Promise<TeamPlayer[]>;
  getByPlayerId(playerId: number): Promise<TeamPlayer[]>;
  getByTeamAndStatus(
    teamId: number,
    status: RequestStatus,
  ): Promise<TeamPlayer[]>;
  create(teamPlayer: Omit<TeamPlayer, "joinedAt">): Promise<TeamPlayer>;
  updateStatus(
    playerId: number,
    teamId: number,
    status: RequestStatus,
  ): Promise<TeamPlayer>;
  delete(playerId: number, teamId: number): Promise<void>;
}
