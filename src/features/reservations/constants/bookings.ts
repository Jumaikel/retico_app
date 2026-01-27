/**
 * Booking Constants
 * Configuraciones y constantes para el módulo de reservas
 */

import { colors } from "@/styles/theme";
import { ReservationStatus } from "@/types/enums/ReservationStatus";

export const statusConfig: Record<
  ReservationStatus,
  { label: string; color: string }
> = {
  [ReservationStatus.PENDING]: { label: "Pendiente", color: colors.semantic.warning.main },
  [ReservationStatus.ACCEPTED]: { label: "Aceptada", color: colors.semantic.success.main },
  [ReservationStatus.REJECTED]: { label: "Rechazada", color: colors.semantic.error.main },
  [ReservationStatus.CANCELLED]: { label: "Cancelada", color: "***REMOVED***a855f7" },
  [ReservationStatus.NO_SHOW]: { label: "No Presente", color: "***REMOVED***dc2626" },
  [ReservationStatus.PAID]: { label: "Pagada", color: colors.semantic.info.main },
};

// Colores por defecto para deportes comunes
// Puede extenderse según los deportes en la BD
export const sportColors: Record<string, { bg: string; text: string }> = {
  Fútbol: { bg: colors.sport.futbol, text: "***REMOVED***ffffff" },
  Baloncesto: { bg: colors.sport.basketball, text: "***REMOVED***ffffff" },
  Tenis: { bg: colors.sport.tennis, text: "***REMOVED***ffffff" },
  // Color por defecto para deportes no especificados
  default: { bg: colors.brand.primary, text: "***REMOVED***ffffff" },
};

/**
 * Obtiene el color de un deporte o devuelve el color por defecto
 */
export const getSportColor = (sport: string): { bg: string; text: string } => {
  return sportColors[sport] || sportColors.default;
};
