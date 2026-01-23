/**
 * Courts React Query Hooks
 * Hooks para búsqueda y gestión de canchas con React Query
 */

import { useQuery } from "@tanstack/react-query";
import {
  CourtsService,
  type CourtSearchParams,
  type CourtWithDistance,
} from "../services/courts.service";
import type { Sport } from "@/types/entities/sport.entity";

// ============================================================================
// Query Keys Factory
// ============================================================================

export const courtsQueryKeys = {
  all: ["courts"] as const,
  search: (params: CourtSearchParams) =>
    [...courtsQueryKeys.all, "search", params] as const,
  detail: (id: number) => [...courtsQueryKeys.all, "detail", id] as const,
  availability: (courtId: number, date: string) =>
    [...courtsQueryKeys.all, "availability", courtId, date] as const,
  sports: ["sports"] as const,
};

// ============================================================================
// Hooks
// ============================================================================

/**
 * Hook para obtener todos los deportes disponibles
 */
export function useSports() {
  return useQuery<Sport[], Error>({
    queryKey: courtsQueryKeys.sports,
    queryFn: () => CourtsService.getSports(),
    staleTime: 1000 * 60 * 60, // 1 hora - los deportes cambian poco
    gcTime: 1000 * 60 * 60 * 24, // Cache por 24h
  });
}

/**
 * Hook para buscar canchas con filtros
 */
export function useSearchCourts(
  params: CourtSearchParams,
  options?: { enabled?: boolean },
) {
  return useQuery<CourtWithDistance[], Error>({
    queryKey: courtsQueryKeys.search(params),
    queryFn: () => CourtsService.searchCourts(params),
    staleTime: 1000 * 60 * 5, // 5 minutos
    enabled: options?.enabled ?? true,
  });
}

/**
 * Hook para obtener una cancha específica
 */
export function useCourtDetail(courtId: number | null) {
  return useQuery({
    queryKey: courtsQueryKeys.detail(courtId ?? 0),
    queryFn: () => CourtsService.getCourtById(courtId!),
    enabled: courtId !== null && courtId > 0,
    staleTime: 1000 * 60 * 10, // 10 minutos
  });
}

/**
 * Hook para obtener disponibilidad de una cancha en una fecha
 */
export function useCourtAvailability(
  courtId: number | null,
  date: string | null,
) {
  return useQuery({
    queryKey: courtsQueryKeys.availability(courtId ?? 0, date ?? ""),
    queryFn: () => CourtsService.getCourtAvailability(courtId!, date!),
    enabled:
      courtId !== null && courtId > 0 && date !== null && date.length > 0,
    staleTime: 1000 * 60 * 2, // 2 minutos - disponibilidad cambia frecuentemente
  });
}

/**
 * Hook para obtener canchas con disponibilidad para un deporte y fecha
 */
export function useCourtsWithAvailability(
  sportId: number | null,
  date: string | null,
) {
  return useQuery({
    queryKey: [...courtsQueryKeys.all, "with-availability", sportId, date],
    queryFn: () => CourtsService.getCourtsWithAvailability(sportId!, date!),
    enabled:
      sportId !== null && sportId > 0 && date !== null && date.length > 0,
    staleTime: 1000 * 60 * 2, // 2 minutos
  });
}
