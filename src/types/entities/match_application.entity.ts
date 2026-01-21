import { MatchStatus } from "./common";

export interface MatchApplication {
  id: number;
  status?: MatchStatus | null;
  date?: string | null;
  reservationId: number;
  userId: number;
}
