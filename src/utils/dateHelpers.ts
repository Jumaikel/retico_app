/**
 * Format date to readable string
 * @param date - Date to format
 * @param format - Format type
 * @returns Formatted date string
 */
export const formatDate = (
  date: Date | string,
  format: "short" | "long" | "time" | "datetime" = "short",
): string => {
  const dateObj = typeof date === "string" ? new Date(date) : date;

  let options: Intl.DateTimeFormatOptions;

  switch (format) {
    case "short":
      options = { day: "2-digit", month: "2-digit", year: "numeric" };
      break;
    case "long":
      options = { day: "numeric", month: "long", year: "numeric" };
      break;
    case "time":
      options = { hour: "2-digit", minute: "2-digit" };
      break;
    case "datetime":
      options = {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      };
      break;
    default:
      options = { day: "2-digit", month: "2-digit", year: "numeric" };
  }

  return dateObj.toLocaleDateString("es-ES", options);
};

/**
 * Get relative time from now (e.g., "hace 2 horas")
 */
export const getRelativeTime = (date: Date | string): string => {
  const dateObj = typeof date === "string" ? new Date(date) : date;
  const now = new Date();
  const diffMs = now.getTime() - dateObj.getTime();
  const diffMinutes = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMinutes < 1) return "ahora mismo";
  if (diffMinutes < 60)
    return `hace ${diffMinutes} minuto${diffMinutes > 1 ? "s" : ""}`;
  if (diffHours < 24)
    return `hace ${diffHours} hora${diffHours > 1 ? "s" : ""}`;
  if (diffDays < 7) return `hace ${diffDays} día${diffDays > 1 ? "s" : ""}`;

  return formatDate(dateObj, "short");
};

/**
 * Get day of week name
 */
export const getDayName = (dayNumber: number): string => {
  const days = [
    "Lunes",
    "Martes",
    "Miércoles",
    "Jueves",
    "Viernes",
    "Sábado",
    "Domingo",
  ];
  return days[dayNumber - 1] || "";
};

/**
 * Format date to a short, friendly format
 * Example: "Lun, 27 Ene" or "Lun, 27 Ene 2026"
 */
export const formatDateShort = (
  date: Date | string,
  includeYear = false,
): string => {
  const dateObj = typeof date === "string" ? new Date(date) : date;

  const options: Intl.DateTimeFormatOptions = {
    weekday: "short",
    day: "numeric",
    month: "short",
    ...(includeYear && { year: "numeric" }),
  };

  return dateObj.toLocaleDateString("es-ES", options);
};
