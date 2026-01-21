/**
 * Reports Types
 * Tipos para el módulo de reportes
 */

export type ReportRange = "week" | "month" | "year";

export interface KpiMetric {
  label: string;
  value: string | number;
  deltaPercent: number;
  previousValueText: string;
  tone?: "success" | "error" | "neutral";
  icon?: "dollar" | "calendar" | "chart";
}

export interface OccupancyDay {
  dayLabel: string;
  percent: number;
}

export interface TopTimeSlot {
  rank: number;
  timeRange: string;
  reservations: number;
  revenue: number;
}

export interface TopCourt {
  rank: number;
  courtName: string;
  sport: string;
  reservations: number;
  revenue: number;
}

export interface ReportsData {
  kpis: KpiMetric[];
  weeklyOccupancy: OccupancyDay[];
  topTimeSlots: TopTimeSlot[];
  topCourts: TopCourt[];
}
