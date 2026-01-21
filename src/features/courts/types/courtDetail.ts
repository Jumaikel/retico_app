/**
 * Court Detail - Additional Types
 * Tipos adicionales para el detalle de canchas
 */

// Court Image entity
export interface CourtImage {
  id: number;
  url: string;
  name?: string | null;
  courtId: number;
}

// Court Rating entity
export interface CourtRating {
  id: number;
  rating: number; // 1-5
  date?: string | null;
  courtId: number;
}

// Time Slot for reservations
export interface TimeSlot {
  time: string;
  available: boolean;
}

// Amenity
export interface Amenity {
  icon: string;
  label: string;
}
