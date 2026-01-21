/**
 * Courts Feature - Types
 * Tipos para el módulo de gestión de canchas
 */

// Common types
export type YesNo = "SI" | "NO";
export type CourtStatus = "ACTIVA" | "SUSPENDIDA_POR_PLAN" | "INACTIVA";

// Court entity
export interface Court {
  id: number;
  name: string;
  description?: string | null;
  address: string;
  latitude: number;
  longitude: number;
  pricePerHour: number;
  active?: YesNo | null;
  reputation?: number | null;
  countryCode: string;
  phone: string;
  status?: CourtStatus | null;
  visibleOnMap?: YesNo | null;
  blockReservations?: YesNo | null;
  sportId: number;
  adminId?: number | null;
}

// Stats interface
export interface CourtsStats {
  total: number;
  active: number;
  inactive: number;
}
