import type { MatchApplicationsRepository } from "@/types/repositories/match_applications.repository";
import type { MatchApplication } from "@/types/entities/match_application.entity";
import type { MatchStatus } from "@/types/enums/ProposalStatus";
import { MatchApplicationsDatasource } from "@/datasources/supabase/match_applications.datasource";

export class MatchApplicationsRepositoryImpl implements MatchApplicationsRepository {
  getAll(): Promise<MatchApplication[]> {
    return MatchApplicationsDatasource.getAll();
  }

  getById(id: number): Promise<MatchApplication> {
    return MatchApplicationsDatasource.getById(id);
  }

  getByChallengeId(challengeId: number): Promise<MatchApplication[]> {
    return MatchApplicationsDatasource.getByChallengeId(challengeId);
  }

  getByUserId(userId: number): Promise<MatchApplication[]> {
    return MatchApplicationsDatasource.getByUserId(userId);
  }

  getByChallengeAndUserId(
    challengeId: number,
    userId: number,
  ): Promise<MatchApplication | null> {
    return MatchApplicationsDatasource.getByChallengeAndUserId(
      challengeId,
      userId,
    );
  }

  create(
    application: Omit<MatchApplication, "id" | "date">,
  ): Promise<MatchApplication> {
    return MatchApplicationsDatasource.create(application);
  }

  updateStatus(id: number, status: MatchStatus): Promise<MatchApplication> {
    return MatchApplicationsDatasource.updateStatus(id, status);
  }

  delete(id: number): Promise<void> {
    return MatchApplicationsDatasource.delete(id);
  }
}
