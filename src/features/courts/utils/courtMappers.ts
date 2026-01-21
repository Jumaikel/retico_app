/**
 * Court Mappers & Utilities
 * Utilidades para mapeo de datos y validación de formularios
 */

import type { Court } from "../types";
import type { CourtImage } from "../types/courtDetail";
import type { CourtSchedule } from "../types/courtSchedule";
import type { YesNo } from "../types";

/**
 * Convierte booleano a tipo YesNo
 */
export const toYesNo = (value: boolean): YesNo => (value ? "SI" : "NO");

/**
 * Convierte tipo YesNo a booleano
 */
export const fromYesNo = (value?: YesNo | null): boolean => value === "SI";

/**
 * Parsea string a número, retorna null si es inválido
 */
export const parseNumber = (value: string): number | null => {
  if (!value.trim()) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
};

/**
 * Payload para crear/actualizar cancha
 */
export type CourtUpsertPayload = {
  court: Omit<Court, "id" | "reputation"> &
    Partial<Pick<Court, "id" | "reputation">>;
  images: Array<Omit<CourtImage, "id"> & Partial<Pick<CourtImage, "id">>>;
  schedules: Array<
    Omit<CourtSchedule, "id"> & Partial<Pick<CourtSchedule, "id">>
  >;
};
