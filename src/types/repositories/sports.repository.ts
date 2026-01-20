import type { Sport } from "@/types/entities/sport.entity";

export interface SportsRepository {
  getAll(): Promise<Sport[]>;
  getById(id: number): Promise<Sport>;
  create(sport: Omit<Sport, "id">): Promise<Sport>;
  update(id: number, sport: Partial<Omit<Sport, "id">>): Promise<Sport>;
  delete(id: number): Promise<void>;
}
