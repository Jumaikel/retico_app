import { MatchStatus } from "../enums/ProposalStatus";

export interface MatchApplication {
  id: number;
  status?: MatchStatus | null;
  date?: string | null;
  userId: number;
  challengeId: number;
}
