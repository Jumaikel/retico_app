import { TeamMemberStatus } from "./common";

// Alias para compatibilidad
type RequestStatus = TeamMemberStatus;

export interface TeamPlayer {
  playerId: number;
  teamId: number;
  joinedAt?: string | null;
  status?: RequestStatus | null;
}
