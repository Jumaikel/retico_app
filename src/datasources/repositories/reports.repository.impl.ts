import type { ReportsRepository, ReportAggregateData } from "@/types/repositories/reports.repository";
import { ReportsDatasource } from "@/datasources/supabase/reports.datasource";

export class ReportsRepositoryImpl implements ReportsRepository {
  getReportData(
    adminId: number,
    startDate: string,
    endDate: string,
  ): Promise<ReportAggregateData> {
    return ReportsDatasource.getReportData(adminId, startDate, endDate);
  }
}
