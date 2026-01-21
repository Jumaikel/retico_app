import type { SportsRepository } from "@/types/repositories/sports.repository";
import type { Sport } from "@/types/entities/sport.entity";
import { SportsDatasource } from "@/datasources/supabase/sports.datasource";

export class SportsRepositoryImpl implements SportsRepository {
  getAll(): Promise<Sport[]> {
    return SportsDatasource.getAll();
  }

  getById(id: number): Promise<Sport> {
    return SportsDatasource.getById(id);
  }

  create(sport: Omit<Sport, "id">): Promise<Sport> {
    return SportsDatasource.create(sport);
  }

  update(id: number, sport: Partial<Omit<Sport, "id">>): Promise<Sport> {
    return SportsDatasource.update(id, sport);
  }

  delete(id: number): Promise<void> {
    return SportsDatasource.delete(id);
  }
}
