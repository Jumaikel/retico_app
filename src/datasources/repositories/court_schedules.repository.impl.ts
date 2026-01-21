import type { CourtSchedulesRepository } from "@/types/repositories/court_schedules.repository";
import type { CourtSchedule } from "@/types/entities/court_schedule.entity";
import { CourtSchedulesDatasource } from "@/datasources/supabase/court_schedules.datasource";

export class CourtSchedulesRepositoryImpl implements CourtSchedulesRepository {
  getByCourtId(courtId: number): Promise<CourtSchedule[]> {
    return CourtSchedulesDatasource.getByCourtId(courtId);
  }

  getById(id: number): Promise<CourtSchedule> {
    return CourtSchedulesDatasource.getById(id);
  }

  bulkCreate(schedules: Omit<CourtSchedule, "id">[]): Promise<CourtSchedule[]> {
    return CourtSchedulesDatasource.bulkCreate(schedules);
  }

  update(
    id: number,
    schedule: Partial<Omit<CourtSchedule, "id">>,
  ): Promise<CourtSchedule> {
    return CourtSchedulesDatasource.update(id, schedule);
  }

  delete(id: number): Promise<void> {
    return CourtSchedulesDatasource.delete(id);
  }
}
