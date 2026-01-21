import type { TeamsRepository } from "@/types/repositories/teams.repository";
import type { Team } from "@/types/entities/team.entity";
import { TeamsDatasource } from "@/datasources/supabase/teams.datasource";

export class TeamsRepositoryImpl implements TeamsRepository {
  getAll(): Promise<Team[]> {
    return TeamsDatasource.getAll();
  }

  getById(id: number): Promise<Team> {
    return TeamsDatasource.getById(id);
  }

  getByCreatorId(creatorId: number): Promise<Team[]> {
    return TeamsDatasource.getByCreatorId(creatorId);
  }

  create(team: Omit<Team, "id" | "createdAt">): Promise<Team> {
    return TeamsDatasource.create(team);
  }

  update(
    id: number,
    team: Partial<Omit<Team, "id" | "createdAt">>,
  ): Promise<Team> {
    return TeamsDatasource.update(id, team);
  }

  delete(id: number): Promise<void> {
    return TeamsDatasource.delete(id);
  }
}
