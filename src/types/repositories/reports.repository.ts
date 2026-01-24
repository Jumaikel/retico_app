import type { Reservation } from "@/types/entities/reservation.entity";
import type { Court } from "@/types/entities/court.entity";
import type { Sport } from "@/types/entities/sport.entity";

/**
 * Interfaz para obtener datos agregados de reportes
 */
export interface ReportAggregateData {
  reservations: Reservation[];
  courts: Court[];
  sports: Sport[];
}

/**
 * Reports Repository Interface
 */
export interface ReportsRepository {
  /**
   * Obtiene todas las reservas y canchas de un administrador
   * para calcular reportes en un rango de fechas
   */
  getReportData(
    adminId: number,
    startDate: string,
    endDate: string,
  ): Promise<ReportAggregateData>;
}
