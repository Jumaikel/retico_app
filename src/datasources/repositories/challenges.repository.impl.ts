import type { ChallengesRepository } from "@/types/repositories/challenges.repository";
import type { Challenge } from "@/types/entities/challenge.entity";
import { ChallengesDatasource } from "@/datasources/supabase/challenges.datasource";

export class ChallengesRepositoryImpl implements ChallengesRepository {
  getAll(): Promise<Challenge[]> {
    return ChallengesDatasource.getAll();
  }

  getById(id: number): Promise<Challenge> {
    return ChallengesDatasource.getById(id);
  }

  getByStatus(status: string): Promise<Challenge[]> {
    return ChallengesDatasource.getByStatus(status);
  }

  getOpen(): Promise<Challenge[]> {
    return ChallengesDatasource.getOpen();
  }

  create(challenge: Omit<Challenge, "id">): Promise<Challenge> {
    return ChallengesDatasource.create(challenge);
  }

  update(id: number, challenge: Partial<Challenge>): Promise<Challenge> {
    return ChallengesDatasource.update(id, challenge);
  }

  delete(id: number): Promise<void> {
    return ChallengesDatasource.delete(id);
  }
}
