import { MatchStatus } from "./common";

export interface MatchApplication {
  id: number;
  status?: MatchStatus | null;
  date?: string | null;
  userId: number;
  challengeId: number;
}
