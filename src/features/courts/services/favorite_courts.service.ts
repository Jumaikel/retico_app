/**
 * Favorite Courts Service
 * Servicio para gestionar canchas favoritas con información completa
 */

import { FavoriteCourtsRepositoryImpl } from "@/datasources/repositories/favorite_courts.repository.impl";
import { CourtsDatasource } from "@/datasources/supabase/courts.datasource";
import { SportsDatasource } from "@/datasources/supabase/sports.datasource";
import { CourtImagesRepositoryImpl } from "@/datasources/repositories/court_images.repository.impl";
import type { CourtWithDistance } from "./courts.service";

const favoriteCourtsRepo = new FavoriteCourtsRepositoryImpl();
const courtImagesRepo = new CourtImagesRepositoryImpl();

// ============================================================================
// Service
// ============================================================================

export const FavoriteCourtsService = {
  /**
   * Get favorite courts for a user with complete information
   */
  async getFavoriteCourts(userId: number): Promise<CourtWithDistance[]> {
    // Get favorite court IDs
    const favorites = await favoriteCourtsRepo.getByUserId(userId);

    if (favorites.length === 0) {
      return [];
    }

    const courtIds = favorites.map((f) => f.courtId);

    // Get all sports for names
    const sports = await SportsDatasource.getAll();
    const sportsMap = new Map(sports.map((s) => [s.id, s.name]));

    // Get court details
    const courts = await Promise.all(
      courtIds.map((id) => CourtsDatasource.getById(id)),
    );

    // Filter out null courts and transform
    const validCourts = courts.filter((court) => court !== null);

    // Add sport names and images
    let results: CourtWithDistance[] = await Promise.all(
      validCourts.map(async (court) => {
        try {
          const images = await courtImagesRepo.getByCourtId(court.id);
          const firstImageUrl =
            images.length > 0
              ? `${images[0].url.split("?")[0]}?t=${Date.now()}`
              : null;

          return {
            ...court,
            sportName: sportsMap.get(court.sportId) ?? "Deporte",
            firstImageUrl,
            distance: undefined,
          };
        } catch (err) {
          console.error(`Error loading image for court ${court.id}:`, err);
          return {
            ...court,
            sportName: sportsMap.get(court.sportId) ?? "Deporte",
            firstImageUrl: null,
            distance: undefined,
          };
        }
      }),
    );

    // Sort by name
    results.sort((a, b) => a.name.localeCompare(b.name));

    return results;
  },

  /**
   * Check if a court is favorite
   */
  async isFavorite(userId: number, courtId: number): Promise<boolean> {
    return favoriteCourtsRepo.isFavorite(userId, courtId);
  },

  /**
   * Add a court to favorites
   */
  async addFavorite(userId: number, courtId: number): Promise<void> {
    await favoriteCourtsRepo.add(userId, courtId);
  },

  /**
   * Remove a court from favorites
   */
  async removeFavorite(userId: number, courtId: number): Promise<void> {
    await favoriteCourtsRepo.remove(userId, courtId);
  },

  /**
   * Toggle favorite status
   */
  async toggleFavorite(userId: number, courtId: number): Promise<boolean> {
    const isFav = await favoriteCourtsRepo.isFavorite(userId, courtId);

    if (isFav) {
      await favoriteCourtsRepo.remove(userId, courtId);
      return false;
    } else {
      await favoriteCourtsRepo.add(userId, courtId);
      return true;
    }
  },
};

export default FavoriteCourtsService;
