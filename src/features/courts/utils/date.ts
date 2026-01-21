/**
 * Date Utilities
 * Funciones auxiliares para manejo de fechas
 */

/**
 * Convierte una fecha a formato ISO YYYY-MM-DD
 */
export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * Suma días a una fecha base
 */
export function addDays(base: Date, days: number): Date {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d;
}

/**
 * Obtiene el nombre corto del día de la semana
 */
export function weekdayShort(d: Date): string {
  const names = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"] as const;
  return names[d.getDay()];
}
