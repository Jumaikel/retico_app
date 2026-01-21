import type { Team } from "@/types/entities/team.entity";

export interface TeamsRepository {
  getAll(): Promise<Team[]>;
  getById(id: number): Promise<Team>;
  getByCreatorId(creatorId: number): Promise<Team[]>;
  create(team: Omit<Team, "id" | "createdAt">): Promise<Team>;
  update(
    id: number,
    team: Partial<Omit<Team, "id" | "createdAt">>,
  ): Promise<Team>;
  delete(id: number): Promise<void>;
}
