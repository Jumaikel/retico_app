import type { TeamRatingsRepository } from "@/types/repositories/team_ratings.repository";
import type { TeamRating } from "@/types/entities/team_rating.entity";
import { TeamRatingsDatasource } from "@/datasources/supabase/team_ratings.datasource";

export class TeamRatingsRepositoryImpl implements TeamRatingsRepository {
  getByTeamId(teamId: number): Promise<TeamRating[]> {
    return TeamRatingsDatasource.getByTeamId(teamId);
  }

  getAverageByTeamId(teamId: number): Promise<number | null> {
    return TeamRatingsDatasource.getAverageByTeamId(teamId);
  }

  create(rating: Omit<TeamRating, "id" | "date">): Promise<TeamRating> {
    return TeamRatingsDatasource.create(rating);
  }

  delete(id: number): Promise<void> {
    return TeamRatingsDatasource.delete(id);
  }
}
