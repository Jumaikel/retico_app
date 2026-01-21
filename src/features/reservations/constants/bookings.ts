/**
 * Booking Constants
 * Configuraciones y constantes para el módulo de reservas
 */

import { colors } from "@/styles/theme";
import { BookingStatus, BookingSport } from "../types";

export const statusConfig: Record<
  BookingStatus,
  { label: string; color: string }
> = {
  pending: { label: "Pendiente", color: colors.semantic.warning.main },
  accepted: { label: "Aceptada", color: colors.semantic.success.main },
  rejected: { label: "Rechazada", color: colors.semantic.error.main },
  completed: { label: "Completada", color: colors.semantic.info.main },
  cancelled: { label: "Cancelada", color: "***REMOVED***a855f7" },
};

export const sportColors: Record<BookingSport, { bg: string; text: string }> = {
  Fútbol: { bg: colors.sport.futbol, text: "***REMOVED***ffffff" },
  Baloncesto: { bg: colors.sport.basketball, text: "***REMOVED***ffffff" },
  Tenis: { bg: colors.sport.tennis, text: "***REMOVED***ffffff" },
};
