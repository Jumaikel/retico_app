/**
 * Court Schedule Entity
 * Entidad de horarios de canchas
 */

import type { YesNo } from "./index";

export interface CourtSchedule {
  id: number;
  dayOfWeek: number; // 1-7 (Lun-Dom)
  startTime: string; // HH:mm:ss
  endTime: string; // HH:mm:ss
  active?: YesNo | null;
  courtId: number;
}
