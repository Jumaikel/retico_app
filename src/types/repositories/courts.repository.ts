import type { Court } from "@/types/entities/court.entity";
import { CourtStatus } from "@/types/enums/CourtStatus";

export interface CourtsRepository {
  getAll(): Promise<Court[]>;
  getById(id: number): Promise<Court>;
  getByAdminId(adminId: number): Promise<Court[]>;
  getNearby(
    latitude: number,
    longitude: number,
    radiusKm: number,
  ): Promise<Court[]>;
  getBySportId(sportId: number): Promise<Court[]>;
  create(court: Omit<Court, "id">): Promise<Court>;
  update(id: number, court: Partial<Omit<Court, "id">>): Promise<Court>;
  delete(id: number): Promise<void>;
}
