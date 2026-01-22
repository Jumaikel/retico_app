import { ChallengeStatus } from "./common";

export interface Challenge {
  id: number;
  status?: ChallengeStatus | null;
  maxPlayers: number;
  confirmedPlayers?: number | null;
  expiresAt: string; // timestamp -> string ISO
  createdAt?: string | null; // timestamp -> string ISO
  message: string;
}
