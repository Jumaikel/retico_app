import { MatchStatus } from "../enums/ProposalStatus";

export interface MatchApplication {
  id: number;
  status?: MatchStatus | null;
  date?: string | null;
  reservationId: number;
  userId: number;
}
