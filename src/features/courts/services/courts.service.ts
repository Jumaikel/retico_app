/**
 * Courts Service
 * Servicio para búsqueda y consulta de canchas
 */

import { CourtsDatasource } from "@/datasources/supabase/courts.datasource";
import { SportsDatasource } from "@/datasources/supabase/sports.datasource";
import { ReservationsDatasource } from "@/datasources/supabase/reservations.datasource";
import { CourtImagesRepositoryImpl } from "@/datasources/repositories/court_images.repository.impl";
import type { Court } from "@/types/entities/court.entity";
import type { Sport } from "@/types/entities/sport.entity";

// ============================================================================
// Types
// ============================================================================

export interface CourtSearchParams {
  query?: string;
  sportId?: number;
  radiusKm?: number;
  userLat?: number;
  userLng?: number;
  maxPricePerHour?: number;
  verifiedOnly?: boolean;
}

export interface CourtWithDistance extends Court {
  distance?: number; // km
  sportName?: string;
  firstImageUrl?: string | null;
}

export interface CourtAvailability {
  court: Court;
  sportName: string;
  availableSlots: { start: string; end: string }[];
}

// ============================================================================
// Helpers
// ============================================================================

/**
 * Calculate distance between two coordinates using Haversine formula
 */
function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Format time string (remove seconds if present)
 */
function formatTime(time: string): string {
  return time.slice(0, 5);
}

// ============================================================================
// Service
// ============================================================================

export const CourtsService = {
  /**
   * Get all available sports
   */
  async getSports(): Promise<Sport[]> {
    return SportsDatasource.getAll();
  },

  /**
   * Get a single court by ID
   */
  async getCourtById(id: number): Promise<Court | null> {
    try {
      return await CourtsDatasource.getById(id);
    } catch {
      return null;
    }
  },

  /**
   * Search courts with filters
   */
  async searchCourts(params: CourtSearchParams): Promise<CourtWithDistance[]> {
    let courts: Court[];

    // Get courts by sport or all
    if (params.sportId) {
      courts = await CourtsDatasource.getBySportId(params.sportId);
    } else {
      courts = await CourtsDatasource.getAll();
    }

    // Get all sports for names
    const sports = await SportsDatasource.getAll();
    const sportsMap = new Map(sports.map((s) => [s.id, s.name]));

    // Repositorio de imágenes
    const courtImagesRepo = new CourtImagesRepositoryImpl();

    // Filter and transform
    let results: CourtWithDistance[] = courts
      .filter((court) => {
        // Only active courts
        if (court.active !== "SI") return false;

        // Only visible on map
        if (court.visibleOnMap !== "SI") return false;

        // Verified filter
        if (params.verifiedOnly && court.verified !== "SI") {
          return false;
        }

        // Price filter
        if (
          params.maxPricePerHour &&
          court.pricePerHour > params.maxPricePerHour
        ) {
          return false;
        }

        // Query filter (name or address)
        if (params.query) {
          const query = params.query.toLowerCase();
          const matchesName = court.name.toLowerCase().includes(query);
          const matchesAddress = court.address.toLowerCase().includes(query);
          if (!matchesName && !matchesAddress) {
            return false;
          }
        }

        return true;
      })
      .map((court) => ({
        ...court,
        sportName: sportsMap.get(court.sportId) ?? "Deporte",
        distance:
          params.userLat && params.userLng
            ? calculateDistance(
                params.userLat,
                params.userLng,
                court.latitude,
                court.longitude,
              )
            : undefined,
        firstImageUrl: undefined, // Se cargará después
      }));

    // Cargar primera imagen para cada cancha
    results = await Promise.all(
      results.map(async (court) => {
        try {
          const images = await courtImagesRepo.getByCourtId(court.id);
          const firstImageUrl =
            images.length > 0
              ? `${images[0].url.split("?")[0]}?t=${Date.now()}`
              : null;
          return { ...court, firstImageUrl };
        } catch (err) {
          console.error(`Error loading image for court ${court.id}:`, err);
          return { ...court, firstImageUrl: null };
        }
      }),
    );

    // Filter by radius if location provided
    if (params.radiusKm && params.userLat && params.userLng) {
      results = results.filter(
        (court) =>
          court.distance !== undefined && court.distance <= params.radiusKm!,
      );
    }

    // Sort: verified + close first, then distance, then name
    results.sort((a, b) => {
      const aVerified = a.verified === "SI";
      const bVerified = b.verified === "SI";
      
      // Priorizar verificadas
      if (aVerified && !bVerified) return -1;
      if (!aVerified && bVerified) return 1;
      
      // Si ambas tienen el mismo estado de verificación, ordenar por distancia
      if (a.distance !== undefined && b.distance !== undefined) {
        return a.distance - b.distance;
      }
      
      // Si no hay distancia, ordenar por nombre
      return a.name.localeCompare(b.name);
    });

    return results;
  },

  /**
   * Get courts with availability for a specific date
   */
  async getCourtsWithAvailability(
    sportId: number,
    date: string,
  ): Promise<CourtAvailability[]> {
    // Get courts for the sport
    const courts = await CourtsDatasource.getBySportId(sportId);

    // Get sport name
    const sports = await SportsDatasource.getAll();
    const sport = sports.find((s) => s.id === sportId);
    const sportName = sport?.name ?? "Deporte";

    // Get availability for each court
    const results = await Promise.all(
      courts
        .filter((court) => court.active === "SI")
        .map(async (court) => {
          const reservations = await ReservationsDatasource.getByDate(
            date,
            court.id,
          );

          // Generate available slots (7am to 10pm)
          const allSlots: { start: string; end: string }[] = [];
          for (let hour = 7; hour < 22; hour++) {
            allSlots.push({
              start: `${hour.toString().padStart(2, "0")}:00`,
              end: `${(hour + 1).toString().padStart(2, "0")}:00`,
            });
          }

          // Filter out reserved slots
          const bookedTimes = new Set(
            reservations
              .filter(
                (r) => r.status !== "CANCELADA" && r.status !== "RECHAZADA",
              )
              .map((r) => formatTime(r.startTime)),
          );

          const availableSlots = allSlots.filter(
            (slot) => !bookedTimes.has(slot.start),
          );

          return {
            court,
            sportName,
            availableSlots,
          };
        }),
    );

    // Only return courts with available slots
    return results.filter((r) => r.availableSlots.length > 0);
  },

  /**
   * Get available time slots for a specific court and date
   */
  async getCourtAvailability(
    courtId: number,
    date: string,
  ): Promise<{ start: string; end: string }[]> {
    const reservations = await ReservationsDatasource.getByDate(date, courtId);

    // Generate all slots (7am to 10pm)
    const allSlots: { start: string; end: string }[] = [];
    for (let hour = 7; hour < 22; hour++) {
      allSlots.push({
        start: `${hour.toString().padStart(2, "0")}:00`,
        end: `${(hour + 1).toString().padStart(2, "0")}:00`,
      });
    }

    // Filter out reserved slots
    const bookedTimes = new Set(
      reservations
        .filter((r) => r.status !== "CANCELADA" && r.status !== "RECHAZADA")
        .map((r) => formatTime(r.startTime)),
    );

    return allSlots.filter((slot) => !bookedTimes.has(slot.start));
  },
};

export default CourtsService;
