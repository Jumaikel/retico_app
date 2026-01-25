/**
 * Reports Service
 * Servicio para calcular métricas y estadísticas de reportes
 */

import type { Reservation } from "@/types/entities/reservation.entity";
import type { Court } from "@/types/entities/court.entity";
import type { Sport } from "@/types/entities/sport.entity";
import type {
  ReportRange,
  ReportsData,
  KpiMetric,
  OccupancyDay,
  TopTimeSlot,
  TopCourt,
} from "../types";
import { ReservationStatus } from "@/types/enums/ReservationStatus";

/**
 * Calcula el rango de fechas basado en el tipo de reporte
 */
export function getDateRange(range: ReportRange): {
  startDate: string;
  endDate: string;
} {
  const now = new Date();
  const endDate = now.toISOString().split("T")[0]; // Fecha actual en formato YYYY-MM-DD
  let startDate: string;

  switch (range) {
    case "week":
      // Hace 7 días
      const weekAgo = new Date(now);
      weekAgo.setDate(now.getDate() - 7);
      startDate = weekAgo.toISOString().split("T")[0];
      break;

    case "month":
      // Hace 30 días
      const monthAgo = new Date(now);
      monthAgo.setDate(now.getDate() - 30);
      startDate = monthAgo.toISOString().split("T")[0];
      break;

    case "year":
      // Hace 365 días
      const yearAgo = new Date(now);
      yearAgo.setDate(now.getDate() - 365);
      startDate = yearAgo.toISOString().split("T")[0];
      break;

    default:
      startDate = endDate;
  }

  return { startDate, endDate };
}

/**
 * Obtiene el rango de fechas del período anterior (para comparación)
 */
export function getPreviousDateRange(range: ReportRange): {
  startDate: string;
  endDate: string;
} {
  const currentRange = getDateRange(range);
  const currentStart = new Date(currentRange.startDate);
  const currentEnd = new Date(currentRange.endDate);

  // Calcular la duración del período actual
  const durationMs = currentEnd.getTime() - currentStart.getTime();

  // Calcular el período anterior
  const prevEnd = new Date(currentStart);
  prevEnd.setDate(prevEnd.getDate() - 1); // Un día antes del inicio actual

  const prevStart = new Date(prevEnd.getTime() - durationMs);

  return {
    startDate: prevStart.toISOString().split("T")[0],
    endDate: prevEnd.toISOString().split("T")[0],
  };
}

/**
 * Calcula la duración en horas de una reserva
 */
function calculateHours(startTime: string, endTime: string): number {
  const [startHour, startMin] = startTime.split(":").map(Number);
  const [endHour, endMin] = endTime.split(":").map(Number);

  const startMinutes = startHour * 60 + startMin;
  const endMinutes = endHour * 60 + endMin;

  return (endMinutes - startMinutes) / 60;
}

/**
 * Calcula el ingreso total de un conjunto de reservas
 */
function calculateTotalRevenue(reservations: Reservation[]): number {
  return reservations.reduce((total, reservation) => {
    const hours = calculateHours(reservation.startTime, reservation.endTime);
    return total + reservation.pricePerHour * hours;
  }, 0);
}

/**
 * Calcula KPIs principales del negocio
 */
export function calculateKpis(
  currentReservations: Reservation[],
  previousReservations: Reservation[],
  courts: Court[],
): KpiMetric[] {
  // Filtrar solo reservas aceptadas o pagadas
  const validStatuses = [ReservationStatus.ACCEPTED, ReservationStatus.PAID];
  const currentValid = currentReservations.filter(
    (r) => r.status && validStatuses.includes(r.status),
  );
  const previousValid = previousReservations.filter(
    (r) => r.status && validStatuses.includes(r.status),
  );

  // 1. KPI de Ingresos
  const currentRevenue = calculateTotalRevenue(currentValid);
  const previousRevenue = calculateTotalRevenue(previousValid);
  const revenueDelta =
    previousRevenue > 0
      ? ((currentRevenue - previousRevenue) / previousRevenue) * 100
      : currentRevenue > 0
        ? 100
        : 0;

  // 2. KPI de Reservas
  const currentCount = currentValid.length;
  const previousCount = previousValid.length;
  const countDelta =
    previousCount > 0
      ? ((currentCount - previousCount) / previousCount) * 100
      : currentCount > 0
        ? 100
        : 0;

  // 3. KPI de Ocupación
  // Calcular horas totales reservadas
  const totalHoursCurrent = currentValid.reduce(
    (sum, r) => sum + calculateHours(r.startTime, r.endTime),
    0,
  );
  const totalHoursPrevious = previousValid.reduce(
    (sum, r) => sum + calculateHours(r.startTime, r.endTime),
    0,
  );

  // Calcular horas disponibles basado en número de canchas
  // Asumimos 12 horas operativas al día
  const hoursPerDay = 12;
  const numberOfCourts = courts.length || 1;

  // Determinar días en el período basado en las reservas
  const daysInPeriod = 30; // Valor aproximado por defecto
  const maxHours = daysInPeriod * hoursPerDay * numberOfCourts;

  const currentOccupancy =
    maxHours > 0 ? Math.min((totalHoursCurrent / maxHours) * 100, 100) : 0;
  const previousOccupancy =
    maxHours > 0 ? Math.min((totalHoursPrevious / maxHours) * 100, 100) : 0;
  const occupancyDelta =
    previousOccupancy > 0 ? currentOccupancy - previousOccupancy : 0;

  return [
    {
      label: "Ingresos",
      value: `₡${Math.round(currentRevenue).toLocaleString("es-CR")}`,
      deltaPercent: Math.round(revenueDelta * 10) / 10,
      previousValueText: `vs. periodo anterior: ₡${Math.round(previousRevenue).toLocaleString("es-CR")}`,
      tone: revenueDelta >= 0 ? "success" : "error",
      icon: "dollar",
    },
    {
      label: "Reservas",
      value: currentCount,
      deltaPercent: Math.round(countDelta * 10) / 10,
      previousValueText: `vs. periodo anterior: ${previousCount} reservas`,
      tone: countDelta >= 0 ? "success" : "error",
      icon: "calendar",
    },
    {
      label: "Ocupación",
      value: `${Math.round(currentOccupancy)}%`,
      deltaPercent: Math.round(occupancyDelta * 10) / 10,
      previousValueText: `vs. periodo anterior: ${Math.round(previousOccupancy)}%`,
      tone: occupancyDelta >= 0 ? "success" : "error",
      icon: "chart",
    },
  ];
}

/**
 * Calcula la ocupación por día de la semana
 */
export function calculateWeeklyOccupancy(
  reservations: Reservation[],
): OccupancyDay[] {
  const validStatuses = [ReservationStatus.ACCEPTED, ReservationStatus.PAID];
  const validReservations = reservations.filter(
    (r) => r.status && validStatuses.includes(r.status),
  );

  // Inicializar contadores para cada día de la semana
  const dayLabels = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
  const dayHours = [0, 0, 0, 0, 0, 0, 0];
  const dayCounts = [0, 0, 0, 0, 0, 0, 0];

  // Acumular horas por día de la semana
  validReservations.forEach((reservation) => {
    const date = new Date(reservation.date + "T00:00:00");
    const dayIndex = date.getDay(); // 0 = Domingo, 1 = Lunes, etc.
    const hours = calculateHours(reservation.startTime, reservation.endTime);

    dayHours[dayIndex] += hours;
    dayCounts[dayIndex] += 1;
  });

  // Calcular porcentajes de ocupación
  // Asumimos 12 horas disponibles por día por cancha
  const maxHoursPerDay = 12;

  return dayLabels.map((label, index) => {
    const totalHours = dayHours[index];
    const count = dayCounts[index];

    // Si hay reservas en ese día, calcular ocupación
    // De lo contrario, ocupación = 0
    const percent =
      count > 0 ? Math.min((totalHours / maxHoursPerDay) * 100, 100) : 0;

    return {
      dayLabel: label,
      percent: Math.round(percent),
    };
  });
}

/**
 * Calcula los horarios más populares (top 5)
 */
export function calculateTopTimeSlots(
  reservations: Reservation[],
): TopTimeSlot[] {
  const validStatuses = [ReservationStatus.ACCEPTED, ReservationStatus.PAID];
  const validReservations = reservations.filter(
    (r) => r.status && validStatuses.includes(r.status),
  );

  // Agrupar por hora de inicio
  const timeSlotMap = new Map<
    string,
    { count: number; revenue: number; startTime: string }
  >();

  validReservations.forEach((reservation) => {
    const startHour = reservation.startTime.substring(0, 5); // HH:mm
    const hours = calculateHours(reservation.startTime, reservation.endTime);
    const revenue = reservation.pricePerHour * hours;

    if (!timeSlotMap.has(startHour)) {
      timeSlotMap.set(startHour, {
        count: 0,
        revenue: 0,
        startTime: startHour,
      });
    }

    const slot = timeSlotMap.get(startHour)!;
    slot.count += 1;
    slot.revenue += revenue;
  });

  // Convertir a array y ordenar por cantidad de reservas
  const slots = Array.from(timeSlotMap.values()).sort(
    (a, b) => b.count - a.count,
  );

  // Tomar top 5 y formatear
  return slots.slice(0, 5).map((slot, index) => {
    // Calcular hora de fin (asumiendo 1 hora por defecto)
    const [hour, minute] = slot.startTime.split(":").map(Number);
    const endHour = (hour + 1).toString().padStart(2, "0");
    const endMinute = minute.toString().padStart(2, "0");

    return {
      rank: index + 1,
      timeRange: `${slot.startTime} - ${endHour}:${endMinute}`,
      reservations: slot.count,
      revenue: Math.round(slot.revenue),
    };
  });
}

/**
 * Calcula las canchas más populares (top 3)
 */
export function calculateTopCourts(
  reservations: Reservation[],
  courts: Court[],
  sports: Sport[],
): TopCourt[] {
  const validStatuses = [ReservationStatus.ACCEPTED, ReservationStatus.PAID];
  const validReservations = reservations.filter(
    (r) => r.status && validStatuses.includes(r.status),
  );

  // Agrupar por cancha
  const courtMap = new Map<number, { count: number; revenue: number }>();

  validReservations.forEach((reservation) => {
    const courtId = reservation.courtId;
    const hours = calculateHours(reservation.startTime, reservation.endTime);
    const revenue = reservation.pricePerHour * hours;

    if (!courtMap.has(courtId)) {
      courtMap.set(courtId, { count: 0, revenue: 0 });
    }

    const court = courtMap.get(courtId)!;
    court.count += 1;
    court.revenue += revenue;
  });

  // Crear array con información de canchas
  const courtStats = Array.from(courtMap.entries())
    .map(([courtId, stats]) => {
      const court = courts.find((c) => c.id === courtId);
      const sport = court
        ? sports.find((s) => s.id === court.sportId)
        : undefined;

      return {
        courtId,
        courtName: court?.name || `Cancha ***REMOVED***${courtId}`,
        sport: sport?.name || "Sin clasificar",
        count: stats.count,
        revenue: stats.revenue,
      };
    })
    .sort((a, b) => b.count - a.count);

  // Tomar top 3
  return courtStats.slice(0, 3).map((stat, index) => ({
    rank: index + 1,
    courtName: stat.courtName,
    sport: stat.sport,
    reservations: stat.count,
    revenue: Math.round(stat.revenue),
  }));
}

/**
 * Genera el reporte completo combinando todas las métricas
 */
export function generateReport(
  currentReservations: Reservation[],
  previousReservations: Reservation[],
  courts: Court[],
  sports: Sport[],
): ReportsData {
  return {
    kpis: calculateKpis(currentReservations, previousReservations, courts),
    weeklyOccupancy: calculateWeeklyOccupancy(currentReservations),
    topTimeSlots: calculateTopTimeSlots(currentReservations),
    topCourts: calculateTopCourts(currentReservations, courts, sports),
  };
}
