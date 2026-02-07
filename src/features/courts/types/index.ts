/**
 * Courts Feature - Types
 * Tipos para el módulo de gestión de canchas
 */

import { YesNo, CourtStatus } from "@/types";

// Re-export for convenience
export { YesNo, CourtStatus };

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
  verified?: YesNo | null;
  sportId: number;
  adminId?: number | null;
  firstImageUrl?: string | null;
  sportName?: string | null;
}

// Stats interface
export interface CourtsStats {
  total: number;
  active: number;
  inactive: number;
}
