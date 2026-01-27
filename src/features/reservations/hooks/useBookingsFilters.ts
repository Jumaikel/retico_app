/**
 * useBookingsFilters Hook
 * Hook para filtrar reservas por estado, deporte, fecha, cancha y necesita rival
 */

import { useMemo, useState } from "react";
import { Booking } from "../types";

export function useBookingsFilters(bookings: Booking[]) {
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterSport, setFilterSport] = useState<string>("all");
  const [filterDate, setFilterDate] = useState<string>("all"); // all, today, week, month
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
      result = result.filter((b) => b.status === filterStatus);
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
            const weekLater = new Date(today);
            weekLater.setDate(weekLater.getDate() + 7);
            return bookingDay >= today && bookingDay < weekLater;
          }
          case "month": {
            const monthLater = new Date(today);
            monthLater.setMonth(monthLater.getMonth() + 1);
            return bookingDay >= today && bookingDay < monthLater;
          }
          default:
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
    () => bookings.filter((b) => b.status === "PENDIENTE").length,
    [bookings],
  );

  const acceptedCount = useMemo(
    () => bookings.filter((b) => b.status === "ACEPTADA").length,
    [bookings],
  );

  const completedCount = useMemo(
    () =>
      bookings.filter(
        (b) =>
          b.status === "PAGADA" ||
          b.status === "CANCELADA" ||
          b.status === "RECHAZADA" ||
          b.status === "NO_PRESENTE",
      ).length,
    [bookings],
  );

  const clearFilters = () => {
    setFilterStatus("all");
    setFilterSport("all");
    setFilterDate("all");
    setFilterCourtId("all");
    setFilterNeedsRival("all");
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
