import type { CourtsRepository } from "@/types/repositories/courts.repository";
import type { Court } from "@/types/entities/court.entity";
import { CourtsDatasource } from "@/datasources/supabase/courts.datasource";

export class CourtsRepositoryImpl implements CourtsRepository {
  getAll(): Promise<Court[]> {
    return CourtsDatasource.getAll();
  }

  getById(id: number): Promise<Court> {
    return CourtsDatasource.getById(id);
  }

  getByAdminId(adminId: number): Promise<Court[]> {
    return CourtsDatasource.getByAdminId(adminId);
  }

  getNearby(
    latitude: number,
    longitude: number,
    radiusKm: number,
  ): Promise<Court[]> {
    return CourtsDatasource.getNearby(latitude, longitude, radiusKm);
  }

  getBySportId(sportId: number): Promise<Court[]> {
    return CourtsDatasource.getBySportId(sportId);
  }

  create(court: Omit<Court, "id">): Promise<Court> {
    return CourtsDatasource.create(court);
  }

  update(id: number, court: Partial<Omit<Court, "id">>): Promise<Court> {
    return CourtsDatasource.update(id, court);
  }

  delete(id: number): Promise<void> {
    return CourtsDatasource.delete(id);
  }
}
