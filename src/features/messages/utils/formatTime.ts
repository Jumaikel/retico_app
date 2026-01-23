/**
 * Time Formatting Utilities
 */

export function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "Ahora";
  if (minutes < 60) return `Hace ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Hace ${hours} h`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Ayer";
  return `${days} días`;
}

export function formatTimeShort(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleTimeString("es-CR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatTime(iso: string | Date): string {
  return formatTimeShort(typeof iso === "string" ? iso : iso.toISOString());
}

/**
 * Formatea una fecha para el separador de días en el chat
 */
export function formatDateSeparator(dateString: string): string {
  const date = new Date(dateString);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) {
    return "Hoy";
  }

  if (date.toDateString() === yesterday.toDateString()) {
    return "Ayer";
  }

  // Si es de este año, mostrar día y mes
  if (date.getFullYear() === today.getFullYear()) {
    return date.toLocaleDateString("es-CR", {
      day: "numeric",
      month: "long",
    });
  }

  // Si es de otro año, mostrar fecha completa
  return date.toLocaleDateString("es-CR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
