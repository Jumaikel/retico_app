/**
 * useBookingsFilters Hook
 * Hook para filtrar reservas por estado y deporte
 */

import { useMemo, useState } from "react";
import { Booking } from "../types";

export function useBookingsFilters(bookings: Booking[]) {
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterSport, setFilterSport] = useState<string>("all");

  const hasActiveFilters = filterStatus !== "all" || filterSport !== "all";

  const filteredBookings = useMemo(() => {
    let result = [...bookings];

    if (filterStatus !== "all") {
      result = result.filter((b) => b.status === filterStatus);
    }

    if (filterSport !== "all") {
      result = result.filter((b) => b.sport === filterSport);
    }

    return result;
  }, [bookings, filterStatus, filterSport]);

  const pendingCount = useMemo(
    () => bookings.filter((b) => b.status === "pending").length,
    [bookings],
  );

  const acceptedCount = useMemo(
    () => bookings.filter((b) => b.status === "accepted").length,
    [bookings],
  );

  const completedCount = useMemo(
    () =>
      bookings.filter(
        (b) =>
          b.status === "completed" ||
          b.status === "cancelled" ||
          b.status === "rejected",
      ).length,
    [bookings],
  );

  const clearFilters = () => {
    setFilterStatus("all");
    setFilterSport("all");
  };

  return {
    filterStatus,
    setFilterStatus,
    filterSport,
    setFilterSport,
    hasActiveFilters,
    filteredBookings,
    pendingCount,
    acceptedCount,
    completedCount,
    clearFilters,
  };
}
