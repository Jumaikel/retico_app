import type { TeamRating } from "@/types/entities/team_rating.entity";

export interface TeamRatingsRepository {
  getByTeamId(teamId: number): Promise<TeamRating[]>;
  getAverageByTeamId(teamId: number): Promise<number | null>;
  create(rating: Omit<TeamRating, "id" | "date">): Promise<TeamRating>;
  delete(id: number): Promise<void>;
}
