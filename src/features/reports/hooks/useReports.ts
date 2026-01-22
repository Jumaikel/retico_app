/**
 * useReports Hook
 * Hook para obtener datos de reportes con mock data
 */

import { useState, useEffect, useCallback } from "react";
import type {
  ReportRange,
  ReportsData,
  KpiMetric,
  OccupancyDay,
  TopTimeSlot,
  TopCourt,
} from "../types";

/**
 * getMockReportsData
 * Genera datos mock basados en el rango seleccionado
 */
const getMockReportsData = (range: ReportRange): ReportsData => {
  const multiplier = range === "week" ? 1 : range === "month" ? 4 : 12;

  const kpis: KpiMetric[] = [
    {
      label: "Ingresos",
      value: `₡${(450000 * multiplier).toLocaleString("es-CR")}`,
      deltaPercent: 16.9,
      previousValueText: `vs. periodo anterior: ₡${(385000 * multiplier).toLocaleString("es-CR")}`,
      tone: "success",
      icon: "dollar",
    },
    {
      label: "Reservas",
      value: 38 * multiplier,
      deltaPercent: -9.5,
      previousValueText: `vs. periodo anterior: ${42 * multiplier} reservas`,
      tone: "error",
      icon: "calendar",
    },
    {
      label: "Ocupación",
      value: "82%",
      deltaPercent: 7.9,
      previousValueText: "vs. periodo anterior: 76%",
      tone: "success",
      icon: "chart",
    },
  ];

  const weeklyOccupancy: OccupancyDay[] = [
    { dayLabel: "Lun", percent: 85 },
    { dayLabel: "Mar", percent: 72 },
    { dayLabel: "Mié", percent: 90 },
    { dayLabel: "Jue", percent: 65 },
    { dayLabel: "Vie", percent: 88 },
    { dayLabel: "Sáb", percent: 95 },
    { dayLabel: "Dom", percent: 78 },
  ];

  const topTimeSlots: TopTimeSlot[] = [
    { rank: 1, timeRange: "18:00 - 19:00", reservations: 24, revenue: 360000 },
    { rank: 2, timeRange: "19:00 - 20:00", reservations: 22, revenue: 330000 },
    { rank: 3, timeRange: "20:00 - 21:00", reservations: 20, revenue: 300000 },
    { rank: 4, timeRange: "17:00 - 18:00", reservations: 18, revenue: 270000 },
    { rank: 5, timeRange: "21:00 - 22:00", reservations: 15, revenue: 225000 },
  ];

  const topCourts: TopCourt[] = [
    {
      rank: 1,
      courtName: "Cancha Fútbol La Sabana",
      sport: "Fútbol",
      reservations: 28,
      revenue: 420000,
    },
    {
      rank: 2,
      courtName: "Cancha Basket Indoor",
      sport: "Baloncesto",
      reservations: 22,
      revenue: 264000,
    },
    {
      rank: 3,
      courtName: "Club Tenis Premium",
      sport: "Tenis",
      reservations: 18,
      revenue: 324000,
    },
  ];

  return { kpis, weeklyOccupancy, topTimeSlots, topCourts };
};

interface UseReportsReturn {
  data: ReportsData | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
}

/**
 * useReports
 * Hook para obtener datos de reportes
 * TODO: Integrar con backend usando React Query
 */
export function useReports(range: ReportRange): UseReportsReturn {
  const [data, setData] = useState<ReportsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(() => {
    setIsLoading(true);
    setError(null);

    // Simular API call
    setTimeout(() => {
      try {
        const mockData = getMockReportsData(range);
        setData(mockData);
      } catch (err) {
        setError(err as Error);
      } finally {
        setIsLoading(false);
      }
    }, 500);
  }, [range]);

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
