/**
 * Format price to currency string
 * @param amount - Amount to format
 * @param currency - Currency code (default: CRC for Costa Rica)
 * @returns Formatted price string
 */
export const formatPrice = (
  amount: number,
  currency: string = "CRC",
): string => {
  return new Intl.NumberFormat("es-CR", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
};

/**
 * Calculate total price for reservation
 * @param pricePerHour - Price per hour
 * @param startTime - Start time (HH:MM)
 * @param endTime - End time (HH:MM)
 * @returns Total price
 */
export const calculateReservationPrice = (
  pricePerHour: number,
  startTime: string,
  endTime: string,
): number => {
  const [startHour, startMinute] = startTime.split(":").map(Number);
  const [endHour, endMinute] = endTime.split(":").map(Number);

  const startMinutes = startHour * 60 + startMinute;
  const endMinutes = endHour * 60 + endMinute;

  const durationHours = (endMinutes - startMinutes) / 60;

  return pricePerHour * durationHours;
};

/**
 * Calculate hours between two times
 */
export const calculateDurationHours = (
  startTime: string,
  endTime: string,
): number => {
  const [startHour, startMinute] = startTime.split(":").map(Number);
  const [endHour, endMinute] = endTime.split(":").map(Number);

  const startMinutes = startHour * 60 + startMinute;
  const endMinutes = endHour * 60 + endMinute;

  return (endMinutes - startMinutes) / 60;
};
