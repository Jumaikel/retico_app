/**
 * Reservation Date Helpers
 * Utilidades centralizadas para manejo de fechas y formateo
 * Evita duplicación de lógica en múltiples screens
 */

/**
 * Formatea fecha ISO a formato DD/MM/YYYY
 */
export function formatDateISO(dateISO: string): string {
  const date = new Date(dateISO + "T00:00:00");
  const day = date.getDate().toString().padStart(2, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

/**
 * Formatea fecha ISO a formato largo: "DD de Mes de YYYY"
 */
export function formatDateLong(dateISO: string): string {
  const date = new Date(dateISO + "T00:00:00");
  return date.toLocaleDateString("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/**
 * Formatea tiempo eliminando segundos: HH:MM:SS -> HH:MM
 */
export function formatTime(time: string): string {
  return time.slice(0, 5);
}

/**
 * Retorna Date de hoy con hora 00:00:00
 */
export function getTodayDate(): Date {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

/**
 * Convierte Date a string ISO: YYYY-MM-DD
 */
export function getDateISO(date: Date): string {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const day = date.getDate().toString().padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Verifica si una fecha es futura o hoy
 */
export function isUpcoming(dateISO: string): boolean {
  const today = getTodayDate();
  const date = new Date(dateISO + "T00:00:00");
  date.setHours(0, 0, 0, 0);
  return date >= today;
}

/**
 * Verifica si una fecha es pasada
 */
export function isPast(dateISO: string): boolean {
  const today = getTodayDate();
  const date = new Date(dateISO + "T00:00:00");
  date.setHours(0, 0, 0, 0);
  return date < today;
}

/**
 * Alias de isPast para consistencia
 */
export function isDateInPast(dateISO: string): boolean {
  return isPast(dateISO);
}

/**
 * Verifica si date1 <= date2
 */
export function isDateBeforeOrEqual(
  date1ISO: string,
  date2ISO: string,
): boolean {
  const date1 = new Date(date1ISO + "T00:00:00");
  const date2 = new Date(date2ISO + "T00:00:00");
  date1.setHours(0, 0, 0, 0);
  date2.setHours(0, 0, 0, 0);
  return date1 <= date2;
}

/**
 * Verifica si una reserva está completada
 * (fecha pasada y no cancelada/rechazada)
 */
export function isReservationCompleted(
  dateISO: string,
  status: string | null | undefined,
): boolean {
  const today = getTodayDate();
  const reservationDate = new Date(dateISO + "T00:00:00");
  reservationDate.setHours(0, 0, 0, 0);

  return (
    reservationDate < today && status !== "CANCELADA" && status !== "RECHAZADA"
  );
}

/**
 * Genera código de reserva: RTC-000001
 */
export function generateBookingCode(id: number): string {
  return `RTC-${id.toString().padStart(6, "0")}`;
}
