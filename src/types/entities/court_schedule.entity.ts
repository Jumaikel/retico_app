import { YesNo } from "../enums/UserRole";

export interface CourtSchedule {
  id: number;
  dayOfWeek: number; // 1-7
  startTime: string; // time -> string format HH:mm:ss
  endTime: string; // time -> string format HH:mm:ss
  active?: YesNo | null;
  courtId: number;
}
