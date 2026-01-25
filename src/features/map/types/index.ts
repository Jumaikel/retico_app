/**
 * Map Feature Types
 * Tipos para el explorador de canchas con mapa
 */

import type { YesNo } from "@/types";

export type ViewMode = "map" | "list";

export interface CourtMarker {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  sportName?: string | null;
  pricePerHour: number;
  active?: YesNo | null;
  firstImageUrl?: string | null;
}

export interface MapRegion {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
}

export interface SportFilter {
  id: string;
  name: string;
  selected: boolean;
}
