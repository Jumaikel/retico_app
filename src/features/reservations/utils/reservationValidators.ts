/**
 * Reservation Validators
 * Validaciones de negocio para reservaciones
 * Centraliza reglas y mensajes de error
 */

import { isDateBeforeOrEqual, isDateInPast } from "./reservationDateHelpers";

/**
 * Valida que hora de fin sea mayor a hora de inicio
 */
export function validateTimeRange(
  startTime: string,
  endTime: string,
): { valid: boolean; error?: string } {
  const start = startTime.slice(0, 5); // HH:MM
  const end = endTime.slice(0, 5); // HH:MM

  if (end <= start) {
    return {
      valid: false,
      error: "La hora de fin debe ser mayor a la de inicio",
    };
  }

  return { valid: true };
}

/**
 * Valida que la fecha no esté en el pasado
 */
export function validateDateNotInPast(
  dateISO: string,
): { valid: boolean; error?: string } {
  if (isDateInPast(dateISO)) {
    return {
      valid: false,
      error: "No puedes seleccionar una fecha en el pasado",
    };
  }

  return { valid: true };
}

/**
 * Valida que dateFrom <= dateTo
 * Acepta null values (filtros opcionales)
 */
export function validateDateRange(
  dateFrom: string | null | undefined,
  dateTo: string | null | undefined,
): { valid: boolean; error?: string } {
  // Si alguno es null/undefined, no validar
  if (!dateFrom || !dateTo) {
    return { valid: true };
  }

  // Validar que dateFrom <= dateTo
  if (!isDateBeforeOrEqual(dateFrom, dateTo)) {
    return {
      valid: false,
      error: "La fecha 'Desde' debe ser menor o igual a 'Hasta'",
    };
  }

  return { valid: true };
}

/**
 * Verifica si una reserva puede ser editada
 * Solo PENDIENTE y ACEPTADA pueden editarse
 */
export function canEditReservation(
  status: string | null | undefined,
): boolean {
  return status === "PENDIENTE" || status === "ACEPTADA";
}

/**
 * Verifica si una reserva puede ser cancelada
 * Solo PENDIENTE y ACEPTADA pueden cancelarse
 */
export function canCancelReservation(
  status: string | null | undefined,
): boolean {
  return status === "PENDIENTE" || status === "ACEPTADA";
}

/**
 * Retorna mensaje de error cuando no se puede editar
 */
export function getEditBlockedMessage(
  status: string | null | undefined,
): string {
  switch (status) {
    case "CANCELADA":
      return "No puedes editar una reserva cancelada";
    case "RECHAZADA":
      return "No puedes editar una reserva rechazada";
    case "PAGADA":
      return "No puedes editar una reserva que ya fue completada y pagada";
    default:
      return "Esta reserva no puede ser editada";
  }
}
