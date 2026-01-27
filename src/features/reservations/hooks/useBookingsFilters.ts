/**
 * useBookingsFilters Hook
 * Hook para filtrar reservas por estado, deporte, fecha, cancha y necesita rival
 */

import { useMemo, useState } from "react";
import { Booking } from "../types";
import { ReservationStatus } from "@/types/enums/ReservationStatus";

// Helper para mapear estados antiguos a nuevos
const mapLegacyStatus = (status: string): ReservationStatus => {
  const legacyMap: Record<string, ReservationStatus> = {
    pending: ReservationStatus.PENDING,
    accepted: ReservationStatus.ACCEPTED,
    rejected: ReservationStatus.REJECTED,
    cancelled: ReservationStatus.CANCELLED,
    completed: ReservationStatus.PAID,
    paid: ReservationStatus.PAID,
  };
  
  // Si ya es un valor nuevo, retornarlo
  if (Object.values(ReservationStatus).includes(status as ReservationStatus)) {
    return status as ReservationStatus;
  }
  
  // Si es un valor antiguo, mapearlo
  return legacyMap[status.toLowerCase()] || (status as ReservationStatus);
};

export function useBookingsFilters(bookings: Booking[]) {
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterSport, setFilterSport] = useState<string>("all");
  const [filterDate, setFilterDate] = useState<string>("all"); // all, today, week, month, or ISO date (YYYY-MM-DD)
  const [filterCourtId, setFilterCourtId] = useState<string>("all");
  const [filterNeedsRival, setFilterNeedsRival] = useState<string>("all"); // all, yes, no

  const hasActiveFilters =
    filterStatus !== "all" ||
    filterSport !== "all" ||
    filterDate !== "all" ||
    filterCourtId !== "all" ||
    filterNeedsRival !== "all";

  const filteredBookings = useMemo(() => {
    let result = [...bookings];

    if (filterStatus !== "all") {
      result = result.filter((b) => {
        const mappedStatus = mapLegacyStatus(b.status);
        return mappedStatus === filterStatus;
      });
    }

    if (filterSport !== "all") {
      result = result.filter((b) => b.sport === filterSport);
    }

    if (filterDate !== "all") {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

      result = result.filter((b) => {
        const bookingDate = new Date(b.date);
        const bookingDay = new Date(
          bookingDate.getFullYear(),
          bookingDate.getMonth(),
          bookingDate.getDate()
        );

        switch (filterDate) {
          case "today":
            return bookingDay.getTime() === today.getTime();
          case "week": {
            // Obtener el inicio de la semana (lunes)
            const dayOfWeek = today.getDay();
            const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // domingo = 0, lunes = 1
            const weekStart = new Date(today);
            weekStart.setDate(weekStart.getDate() - daysToMonday);
            
            // Fin de la semana (domingo)
            const weekEnd = new Date(weekStart);
            weekEnd.setDate(weekEnd.getDate() + 7);
            
            return bookingDay >= weekStart && bookingDay < weekEnd;
          }
          case "month": {
            // Inicio del mes actual
            const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
            // Inicio del próximo mes
            const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 1);
            
            return bookingDay >= monthStart && bookingDay < monthEnd;
          }
          default:
            // Si no es una opción predefinida, asumir que es una fecha ISO (YYYY-MM-DD)
            if (filterDate.match(/^\d{4}-\d{2}-\d{2}$/)) {
              const specificDate = new Date(filterDate + "T00:00:00");
              return bookingDay.getTime() === specificDate.getTime();
            }
            return true;
        }
      });
    }

    if (filterCourtId !== "all") {
      result = result.filter((b) => b.courtId?.toString() === filterCourtId);
    }

    if (filterNeedsRival !== "all") {
      const needsRival = filterNeedsRival === "yes";
      result = result.filter((b) => b.needsRival === needsRival);
    }

    return result;
  }, [bookings, filterStatus, filterSport, filterDate, filterCourtId, filterNeedsRival]);

  const pendingCount = useMemo(
    () => bookings.filter((b) => {
      const mappedStatus = mapLegacyStatus(b.status);
      return mappedStatus === ReservationStatus.PENDING;
    }).length,
    [bookings],
  );

  const acceptedCount = useMemo(
    () => bookings.filter((b) => {
      const mappedStatus = mapLegacyStatus(b.status);
      return mappedStatus === ReservationStatus.ACCEPTED;
    }).length,
    [bookings],
  );

  const completedCount = useMemo(
    () =>
      bookings.filter((b) => {
        const mappedStatus = mapLegacyStatus(b.status);
        return (
          mappedStatus === ReservationStatus.PAID ||
          mappedStatus === ReservationStatus.CANCELLED ||
          mappedStatus === ReservationStatus.REJECTED ||
          mappedStatus === ReservationStatus.NO_SHOW
        );
      }).length,
    [bookings],
  );

  const clearFilters = () => {
    setFilterStatus("all");
    setFilterSport("all");
    setFilterDate("all");
    setFilterCourtId("all");
    setFilterNeedsRival("all");
  };

  const setSpecificDateFilter = (date: string) => {
    setFilterDate(date);
  };

  // Obtener lista única de canchas
  const availableCourts = useMemo(() => {
    const courtsMap = new Map<number, { id: number; name: string }>();
    bookings.forEach((b) => {
      if (b.courtId && b.courtName) {
        courtsMap.set(b.courtId, { id: b.courtId, name: b.courtName });
      }
    });
    return Array.from(courtsMap.values()).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }, [bookings]);

  // Obtener lista única de deportes desde las reservas
  const availableSports = useMemo(() => {
    const sportsSet = new Set<string>();
    bookings.forEach((b) => {
      if (b.sport) {
        sportsSet.add(b.sport);
      }
    });
    return Array.from(sportsSet)
      .sort()
      .map((sport, index) => ({ id: index + 1, name: sport }));
  }, [bookings]);

  return {
    filterStatus,
    setFilterStatus,
    filterSport,
    setFilterSport,
    filterDate,
    setFilterDate,
    setSpecificDateFilter,
    filterCourtId,
    setFilterCourtId,
    filterNeedsRival,
    setFilterNeedsRival,
    hasActiveFilters,
    filteredBookings,
    pendingCount,
    acceptedCount,
    completedCount,
    availableCourts,
    availableSports,
    clearFilters,
  };
}
