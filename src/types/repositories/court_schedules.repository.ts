import type { CourtSchedule } from "@/types/entities/court_schedule.entity";

export interface CourtSchedulesRepository {
  getByCourtId(courtId: number): Promise<CourtSchedule[]>;
  getById(id: number): Promise<CourtSchedule>;
  bulkCreate(schedules: Omit<CourtSchedule, "id">[]): Promise<CourtSchedule[]>;
  update(
    id: number,
    schedule: Partial<Omit<CourtSchedule, "id">>,
  ): Promise<CourtSchedule>;
  delete(id: number): Promise<void>;
}
