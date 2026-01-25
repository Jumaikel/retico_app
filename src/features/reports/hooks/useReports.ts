/**
 * useReports Hook
 * Hook para obtener datos de reportes
 */

import { useState, useEffect, useCallback } from "react";
import { useAuthStore } from "@/store/authStore";
import { ReportsRepositoryImpl } from "@/datasources/repositories/reports.repository.impl";
import {
  getDateRange,
  getPreviousDateRange,
  generateReport,
} from "../services/reports.service";
import type { ReportRange, ReportsData } from "../types";

const reportsRepository = new ReportsRepositoryImpl();

interface UseReportsReturn {
  data: ReportsData | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
}

/**
 * useReports
 * Hook para obtener datos de reportes del usuario administrador autenticado
 */
export function useReports(range: ReportRange): UseReportsReturn {
  const [data, setData] = useState<ReportsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const user = useAuthStore((state) => state.user);

  const fetchData = useCallback(async () => {
    if (!user?.id) {
      setError(new Error("Usuario no autenticado"));
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Obtener rangos de fechas para el período actual y anterior
      const currentRange = getDateRange(range);
      const previousRange = getPreviousDateRange(range);

      // Obtener datos del período actual
      const currentData = await reportsRepository.getReportData(
        user.id,
        currentRange.startDate,
        currentRange.endDate,
      );

      // Obtener datos del período anterior para comparación
      const previousData = await reportsRepository.getReportData(
        user.id,
        previousRange.startDate,
        previousRange.endDate,
      );

      // Generar el reporte con todas las métricas calculadas
      const report = generateReport(
        currentData.reservations,
        previousData.reservations,
        currentData.courts,
        currentData.sports,
      );

      setData(report);
    } catch (err) {
      console.error("Error fetching reports:", err);
      setError(err as Error);
    } finally {
      setIsLoading(false);
    }
  }, [range, user?.id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    data,
    isLoading,
    error,
    refetch: fetchData,
  };
}
