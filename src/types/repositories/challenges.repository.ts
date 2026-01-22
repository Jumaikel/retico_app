import type { Challenge } from "@/types/entities/challenge.entity";

export interface ChallengesRepository {
  getAll(): Promise<Challenge[]>;
  getById(id: number): Promise<Challenge>;
  getByStatus(status: string): Promise<Challenge[]>;
  getOpen(): Promise<Challenge[]>;
  create(challenge: Omit<Challenge, "id">): Promise<Challenge>;
  update(id: number, challenge: Partial<Challenge>): Promise<Challenge>;
  delete(id: number): Promise<void>;
}
